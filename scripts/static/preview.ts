/**
 * Serves dist/static the way Cloudflare Pages does (clean URLs + single-page-app
 * fallback) so the built website can be checked locally before deploying.
 *
 * Usage: npm run preview   -> http://localhost:4000 (STATIC_PORT or PORT overrides)
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const dir = path.resolve(process.env.STATIC_OUT || 'dist/static');
const port = Number(process.env.STATIC_PORT || process.env.PORT) || 4000;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

if (!fs.existsSync(path.join(dir, 'index.html'))) {
  console.error(`[static] ${dir} has no build yet. Run "npm run build" first.`);
  process.exit(1);
}

function resolveFile(urlPath: string): string | null {
  let pathname: string;
  try {
    pathname = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const file = path.join(dir, pathname);
  if (!file.startsWith(dir + path.sep) && file !== dir) return null;
  if (path.basename(file).startsWith('_') || path.basename(file).startsWith('.')) return null;
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

http
  .createServer((req, res) => {
    const urlPath = (req.url ?? '/').split('?')[0]!;
    // Like Cloudflare Pages: unknown paths get the app shell (the app shows its own 404 page).
    const file = resolveFile(urlPath) ?? path.join(dir, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') return void res.end();
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`[static] Previewing ${path.relative(process.cwd(), dir)} at http://localhost:${port}`));
