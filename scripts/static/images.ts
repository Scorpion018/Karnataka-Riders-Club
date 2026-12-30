/**
 * Resolves image cells: Google Drive links (including Google Form uploads) are
 * downloaded once, optimized and cached; /uploads paths and https links pass through.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { isPublicImagePath } from './sanitize.js';
import type { GoogleClient } from './google.js';
import type { ImageResolver } from './transform.js';

const DRIVE_PATTERNS = [
  /drive\.google\.com\/file\/d\/([\w-]{20,})/,
  /drive\.google\.com\/(?:open|uc|thumbnail)\?(?:[^#]*&)?id=([\w-]{20,})/,
  /docs\.google\.com\/uc\?(?:[^#]*&)?id=([\w-]{20,})/,
  /lh3\.googleusercontent\.com\/d\/([\w-]{20,})/,
];

export function driveFileId(value: string): string | null {
  for (const pattern of DRIVE_PATTERNS) {
    const m = pattern.exec(value);
    if (m) return m[1]!;
  }
  return null;
}

const UPLOAD_PATH = /^\/uploads\/[A-Za-z0-9/_.-]+$/;
const KEEP_FORMATS: Record<string, string> = { jpeg: 'jpg', png: 'png', webp: 'webp', gif: 'gif' };

interface CacheMeta {
  ext: string;
}

/** /uploads/x/abc.jpg -> its generated thumbnail and large WebP versions. */
export function variantUrls(url: string): { thumbUrl: string; largeUrl: string } {
  const slash = url.lastIndexOf('/');
  const dir = url.slice(0, slash);
  const base = url.slice(slash + 1).replace(/\.[^.]+$/, '');
  return { thumbUrl: `${dir}/thumbs/${base}.webp`, largeUrl: `${dir}/large/${base}.webp` };
}

/** Writes thumbs/<base>.webp (640px) and large/<base>.webp (1920px) next to the original. */
export async function createVariants(input: Buffer | string, dir: string, base: string): Promise<void> {
  await fs.mkdir(path.join(dir, 'thumbs'), { recursive: true });
  await fs.mkdir(path.join(dir, 'large'), { recursive: true });
  const image = () => sharp(input, { animated: false, failOn: 'none' }).rotate();
  await image()
    .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 76 })
    .toFile(path.join(dir, 'thumbs', `${base}.webp`));
  await image()
    .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(dir, 'large', `${base}.webp`));
}

async function exists(file: string): Promise<boolean> {
  return fs.access(file).then(
    () => true,
    () => false,
  );
}

async function copyVariants(from: string, to: string, id: string, ext: string) {
  await fs.mkdir(path.join(to, 'thumbs'), { recursive: true });
  await fs.mkdir(path.join(to, 'large'), { recursive: true });
  await fs.copyFile(path.join(from, `${id}.${ext}`), path.join(to, `${id}.${ext}`));
  for (const sub of ['thumbs', 'large']) {
    const file = path.join(from, sub, `${id}.webp`);
    if (await exists(file)) await fs.copyFile(file, path.join(to, sub, `${id}.webp`));
  }
}

export function createImageResolver(options: {
  google: GoogleClient | null;
  uploadsDir: string;
  cacheDir: string;
  warnings: string[];
}): ImageResolver {
  const { google, uploadsDir, cacheDir, warnings } = options;
  const driveDir = path.join(uploadsDir, 'drive');
  const done = new Map<string, Promise<string>>();
  let warnedNoGoogle = false;

  async function processDrive(id: string, where: string): Promise<string> {
    const cached = path.join(cacheDir, id);
    const metaFile = path.join(cached, 'meta.json');
    let meta: CacheMeta | null = null;
    if (await exists(metaFile)) meta = JSON.parse(await fs.readFile(metaFile, 'utf8')) as CacheMeta;

    if (!meta) {
      if (!google) {
        if (!warnedNoGoogle) {
          warnings.push('Google Drive images were skipped because no Google service account is configured.');
          warnedNoGoogle = true;
        }
        return '';
      }
      let buffer: Buffer;
      let info: Awaited<ReturnType<ReturnType<typeof sharp>['metadata']>>;
      try {
        buffer = await google.downloadDriveFile(id);
        try {
          info = await sharp(buffer).metadata();
        } catch {
          buffer = await google.downloadDriveFile(id, true);
          info = await sharp(buffer).metadata();
        }
      } catch (err) {
        warnings.push(`${where}: could not load Google Drive file ${id} (${(err as Error).message}). Share the file or its folder with the service account.`);
        return '';
      }
      const ext = (info.format && KEEP_FORMATS[info.format]) || 'jpg';
      await fs.mkdir(cached, { recursive: true });
      let original: Buffer;
      if (ext === 'gif') {
        original = buffer;
      } else {
        const pipeline = sharp(buffer, { failOn: 'none' })
          .rotate()
          .resize({ width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true });
        original =
          ext === 'png'
            ? await pipeline.png({ compressionLevel: 9 }).toBuffer()
            : ext === 'webp'
              ? await pipeline.webp({ quality: 85 }).toBuffer()
              : await pipeline.jpeg({ quality: 85, mozjpeg: true }).toBuffer();
      }
      await fs.writeFile(path.join(cached, `${id}.${ext}`), original);
      await createVariants(original, cached, id);
      meta = { ext };
      await fs.writeFile(metaFile, JSON.stringify(meta));
    }

    await copyVariants(cached, driveDir, id, meta.ext);
    return `/uploads/drive/${id}.${meta.ext}`;
  }

  return async (value, where) => {
    const v = value.trim();
    if (!v) return '';
    if (isPublicImagePath(v)) return v;
    if (v.startsWith('/uploads/')) {
      if (UPLOAD_PATH.test(v) && !v.includes('..')) return v;
      warnings.push(`${where}: "${v}" is not a valid /uploads path.`);
      return '';
    }
    const id = driveFileId(v);
    if (id) {
      if (!done.has(id)) done.set(id, processDrive(id, where));
      return done.get(id)!;
    }
    if (/^https?:\/\//i.test(v)) {
      if (/drive\.google\.com\/drive\/folders/.test(v)) {
        warnings.push(`${where}: that is a Drive folder link; link to individual image files instead.`);
        return '';
      }
      return v;
    }
    warnings.push(`${where}: "${v.slice(0, 80)}" is not an image link.`);
    return '';
  };
}
