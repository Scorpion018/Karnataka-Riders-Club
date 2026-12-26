/**
 * Builds the static website from the Google Sheet.
 *
 *   1. `vite build --mode static` has already written the React app to dist/static.
 *   2. The sheet is converted into validated, sanitized content (see transform.ts).
 *   3. That content is turned into the data files the pages load (data/*.json),
 *       plus robots.txt, sitemap.xml and the SEO-filled index.html (and a GitHub Pages fallback when enabled).
 *   4. Only the images the content references are copied next to them.
 *
 * Usage: npm run build   (see README)
 */
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createImageResolver, variantUrls } from './images.js';
import * as S from './schemas.js';
import { contentHash, loadSheets, PUBLIC_CONTACT_ENV_KEYS } from './sources.js';
import { transformWorkbook } from './transform.js';

const root = process.cwd();
const OUT = path.resolve(root, process.env.STATIC_OUT || 'dist/static');
const WORK = path.resolve(root, process.env.STATIC_WORK || '.static-build');
const CACHE = path.resolve(root, process.env.STATIC_CACHE || '.static-cache/drive');
const SAMPLES = path.resolve(root, 'sample-images');
const SITE_URL = (process.env.SITE_URL || 'http://localhost:4000').replace(/\/+$/, '');

const HEADERS = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; frame-src https://www.youtube-nocookie.com https://www.youtube.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/uploads/*
  Cache-Control: public, max-age=604800

/data/*
  Cache-Control: public, max-age=0, must-revalidate
  X-Robots-Tag: noindex
`;

const STATIC_PATHS = ['/', '/rides', '/members', '/photos', '/achievements', '/join', '/goodies', '/partners', '/privacy', '/terms'];

/* ----------------------------- Public content ----------------------------- */

type Item = { id: string; order: number; published: boolean } & Record<string, unknown>;

/** Visible rows in sheet order; private contact details are removed unless the row allows them. */
function publicItems<T>(items: unknown, hidePrivate = false): T[] {
  const visible = [...((items as Item[] | undefined) ?? [])].sort((a, b) => a.order - b.order).filter((item) => item.published);
  if (!hidePrivate) return visible as unknown as T[];
  return visible.map((item) => {
    const out: Item = { ...item };
    if (!item.showPhone) out.phone = '';
    if (!item.showInstagram) out.instagram = '';
    if ('showCity' in item && !item.showCity) out.city = '';
    if ('showMotorcycle' in item && !item.showMotorcycle) out.motorcycle = '';
    if (!item.showDetails) out.details = '';
    return out;
  }) as unknown as T[];
}

function publicRules(rules: S.Rules): S.Rules {
  return {
    ...rules,
    intro: rules.showText ? rules.intro : '',
    sections: rules.showText ? rules.sections.filter((s) => s.enabled) : [],
  };
}

function instagramUrl(handle: string): string {
  const value = handle.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `https://www.instagram.com/${value.replace(/^@/, '').replace(/^instagram\.com\//i, '').replace(/\/+$/, '')}/`;
}

function applyPublicContactEnvironment(settings: S.Settings): S.Settings {
  const value = (key: (typeof PUBLIC_CONTACT_ENV_KEYS)[number], fallback: string) => process.env[key]?.trim() || fallback;
  const whatsapp = value('CONTACT_WHATSAPP_URL', settings.contact.whatsapp);
  const configured = S.settingsSchema.safeParse({
    ...settings,
    contact: {
      ...settings.contact,
      phone: value('CONTACT_PHONE', settings.contact.phone),
      email: value('CONTACT_EMAIL', settings.contact.email),
      address: value('CONTACT_ADDRESS', settings.contact.address),
      whatsapp,
    },
    social: {
      ...settings.social,
      instagram: process.env.INSTAGRAM_HANDLE?.trim() ? instagramUrl(process.env.INSTAGRAM_HANDLE) : settings.social.instagram,
      youtube: value('YOUTUBE_URL', settings.social.youtube),
      facebook: value('FACEBOOK_URL', settings.social.facebook),
      whatsapp: value('CONTACT_WHATSAPP_URL', settings.social.whatsapp),
    },
  });
  if (!configured.success) {
    const issues = configured.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid public contact or social environment configuration: ${issues}`);
  }
  return configured.data;
}

function publicHomepage(home: S.Homepage): S.Homepage {
  return {
    ...home,
    hero: { ...home.hero, slides: home.hero.slides.filter((s) => s.enabled) },
    banners: home.banners.filter((b) => b.enabled),
    activeMembers: { ...home.activeMembers, entries: home.activeMembers.entries.filter((item) => item.enabled) },
    contact: { ...home.contact, cards: home.contact.cards.filter((c) => c.enabled) },
  };
}

function computeStats(home: S.Homepage, settings: S.Settings, members: S.Member[], rides: S.Ride[]) {
  const auto = {
    riders: members.length,
    rides: rides.filter((r) => r.status !== 'cancelled').length,
    years: Math.max(0, new Date().getFullYear() - settings.foundingYear),
  };
  const pick = (key: 'riders' | 'rides' | 'years') => {
    const stat = home.stats[key];
    return { label: stat.label, value: stat.mode === 'auto' ? auto[key] : stat.value, suffix: stat.suffix, mode: stat.mode };
  };
  return { riders: pick('riders'), rides: pick('rides'), years: pick('years') };
}

/** Everything the website loads, keyed by its file under data/. */
function buildPublicData(files: Record<string, unknown>, warnings: string[] = []): Record<string, unknown> {
  const settings = files.settings as S.Settings;
  const homepage = files.homepage as S.Homepage;
  const rules = files.rules as S.Rules;
  const members = publicItems<S.Member>(files.members, true).map((member) => ({
    ...member,
    birthday: member.birthday ? member.birthday.slice(5) : '',
  }));
  const birthdays = members.filter((member) => member.birthday);
  const memberById = new Map(members.filter((member) => member.memberId).map((member) => [member.memberId.toLowerCase(), member]));
  const activeMembers: S.Member[] = [];
  const selectedIds = new Set<string>();
  for (const entry of homepage.activeMembers.entries.filter((item) => item.enabled)) {
    const memberId = entry.memberId.toLowerCase();
    const member = memberById.get(memberId);
    if (!member) {
      warnings.push(`Top 10 Active Members: Member ID "${entry.memberId}" is missing or unpublished; row skipped.`);
      continue;
    }
    if (selectedIds.has(member.id)) {
      warnings.push(`Top 10 Active Members: Member ID "${entry.memberId}" is duplicated; row skipped.`);
      continue;
    }
    selectedIds.add(member.id);
    activeMembers.push(member);
    if (activeMembers.length === 10) break;
  }
  const leadership = publicItems<S.Leader>(files.leadership);
  const rides = publicItems<S.Ride>(files.rides);
  const photos = publicItems<S.Photo>(files.gallery);
  const albums = publicItems<S.Album>(files.albums);
  const products = publicItems<S.Product>(files.products);
  const achievements = publicItems<S.Achievement>(files.achievements);
  const accessories = publicItems<S.MediaPartner>(files.partners);
  const collaborations = publicItems<S.MediaPartner>(files.collaborations);
  const socialPartners = publicItems<S.SocialPartner>(files['social-partners'], true);

  const featured = photos.filter((p) => p.featured);
  const data: Record<string, unknown> = {
    settings,
    homepage: {
      homepage: publicHomepage(homepage),
      leadership,
      birthdays,
      activeMembers,
      collaborations,
      accessories,
      gallery: (featured.length ? featured : photos).slice(0, homepage.gallery.limit),
      rules: publicRules(rules),
      stats: computeStats(homepage, settings, members, rides),
    },
    members,
    leadership,
    rides,
    gallery: { albums, photos, downloadsEnabled: settings.galleryDownloads },
    products,
    achievements: achievements.map(({ content: _content, ...rest }) => rest),
    partners: socialPartners,
    'social-partners': socialPartners,
    accessories,
    collaborations,
    community: files.community,
    rules: publicRules(rules),
  };
  for (const [kind, list] of [['rides', rides], ['achievements', achievements]] as const) {
    for (const item of list as { id: string; slug: string }[]) {
      for (const key of new Set([item.slug, item.id])) if (key) data[`${kind}/${key}`] = item;
    }
  }
  return data;
}

/* --------------------------------- Pages ---------------------------------- */

const escapeHtml = (value: string) => value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function seoHtml(template: string, settings: S.Settings): string {
  const title = escapeHtml(settings.seo.title || settings.siteName);
  const description = escapeHtml(settings.seo.description || settings.description);
  const image = settings.seo.ogImage ? `${SITE_URL}${settings.seo.ogImage}` : '';
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${description}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${escapeHtml(image)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${escapeHtml(SITE_URL + '/')}$2`);
}

function sitemap(rides: S.Ride[], achievements: S.Achievement[]): string {
  const urls = [
    ...STATIC_PATHS.map((p) => ({ loc: p, lastmod: '' })),
    ...rides.filter((r) => !r.externalUrl).map((r) => ({ loc: `/rides/${r.slug}`, lastmod: r.updatedAt })),
    ...achievements.map((a) => ({ loc: `/achievements/${a.slug}`, lastmod: a.updatedAt })),
  ];
  const body = urls
    .map((u) => `  <url><loc>${SITE_URL}${encodeURI(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function writeFile(file: string, body: string | Buffer) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, body);
}

async function main() {
  const started = Date.now();
  const { sheets, source, google } = await loadSheets();
  console.log(`[static] Reading content from ${source}${google ? ` (Google account ${google.email})` : ''}`);

  await fs.rm(WORK, { recursive: true, force: true });
  const uploadsDir = path.join(WORK, 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });
  if (existsSync(SAMPLES)) await fs.cp(SAMPLES, path.join(uploadsDir, 'samples'), { recursive: true });

  const warnings: string[] = [];
  const resolveImage = createImageResolver({ google, uploadsDir, cacheDir: CACHE, warnings });
  const result = await transformWorkbook(sheets, {
    resolveImage,
    dateOrder: process.env.DATE_ORDER === 'MDY' ? 'MDY' : 'DMY',
  });
  warnings.push(...result.warnings);
  result.files.settings = applyPublicContactEnvironment(result.files.settings as S.Settings);

  const data = buildPublicData(result.files, warnings);
  const settings = data.settings as S.Settings;

  await fs.rm(path.join(OUT, 'data'), { recursive: true, force: true });
  await fs.rm(path.join(OUT, 'uploads'), { recursive: true, force: true });
  const written: string[] = [];
  for (const [name, value] of Object.entries(data)) {
    const body = JSON.stringify({ data: value });
    await writeFile(path.join(OUT, 'data', `${name}.json`), body);
    written.push(body);
  }

  const rides = (data.rides as S.Ride[]) ?? [];
  const achievementList = publicItems<S.Achievement>(result.files.achievements);
  await writeFile(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  await writeFile(path.join(OUT, 'sitemap.xml'), sitemap(rides, achievementList));
  // index.html exists after `vite build`; `npm run dev` generates only the content, so it is skipped there.
  const indexFile = path.join(OUT, 'index.html');
  if (existsSync(indexFile)) {
    const html = seoHtml(await fs.readFile(indexFile, 'utf8'), settings);
    await writeFile(indexFile, html);
    if (process.env.GITHUB_PAGES === 'true') await writeFile(path.join(OUT, '404.html'), html);
  }
  await writeFile(path.join(OUT, '_headers'), HEADERS);

  // Copy only the images the content uses (plus their thumbnail/large variants).
  const urls = new Set<string>();
  for (const body of written) for (const m of body.matchAll(/\/uploads\/[A-Za-z0-9/_.-]+/g)) urls.add(m[0]);
  let copied = 0;
  for (const url of urls) {
    const related = /\/(thumbs|large)\//.test(url) || /\.gif$/i.test(url) ? [url] : [url, ...Object.values(variantUrls(url))];
    for (const rel of related) {
      const from = path.join(uploadsDir, decodeURIComponent(rel.slice('/uploads/'.length)));
      if (!existsSync(from)) {
        if (rel === url) warnings.push(`Image ${url} is referenced but does not exist.`);
        continue;
      }
      await fs.mkdir(path.dirname(path.join(OUT, rel)), { recursive: true });
      await fs.copyFile(from, path.join(OUT, rel));
      copied++;
    }
  }

  await writeFile(
    path.join(OUT, 'data', 'version.json'),
    JSON.stringify({ contentHash: contentHash(sheets), builtAt: new Date().toISOString() }),
  );

  const report = [
    `Built ${path.relative(root, OUT)} from ${source} in ${((Date.now() - started) / 1000).toFixed(1)}s`,
    `Images copied: ${copied}`,
    ...Object.entries(result.counts).map(([tab, n]) => `  ${tab}: ${n}`),
    ...(warnings.length ? ['', `Warnings (${warnings.length}):`, ...warnings.map((w) => `  - ${w}`)] : ['', 'No warnings.']),
    ...(result.notes.length ? ['', 'Notes:', ...result.notes.map((n) => `  - ${n}`)] : []),
  ].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `### Website build\n\n\`\`\`\n${report}\n\`\`\`\n`);
  }
}

main().then(
  () => process.exit(0),
  (err: unknown) => {
    console.error(`[static] Build failed: ${(err as Error).message}`);
    process.exit(1);
  },
);
