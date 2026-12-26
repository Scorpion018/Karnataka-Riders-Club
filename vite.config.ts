import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const siteDir = path.resolve(import.meta.dirname, 'dist/static');
const githubPages = process.env.GITHUB_PAGES === 'true';
const base = githubPages ? '/Karnataka-Riders-Club/' : '/';
const TYPES: Record<string, string> = {
  '.json': 'application/json',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

/** `npm run dev`: serves the generated /data, /uploads, robots.txt and sitemap.xml from dist/static. */
function generatedContent(): Plugin {
  return {
    name: 'generated-content',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const requestPath = decodeURIComponent((req.url ?? '').split('?')[0]!);
        const basePath = base === '/' ? '' : base.slice(0, -1);
        const url = basePath && requestPath.startsWith(`${basePath}/`) ? requestPath.slice(basePath.length) : requestPath;
        if (!/^\/(data|uploads)\//.test(url) && url !== '/robots.txt' && url !== '/sitemap.xml') return next();
        const file = path.join(siteDir, url);
        if (!file.startsWith(siteDir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

function githubPagesFallback(): Plugin {
  return {
    name: 'github-pages-fallback',
    closeBundle() {
      const indexFile = path.join(siteDir, 'index.html');
      if (githubPages && fs.existsSync(indexFile)) fs.copyFileSync(indexFile, path.join(siteDir, '404.html'));
    },
  };
}

export default defineConfig({
  base,
  root: 'client',
  publicDir: 'public',
  // Read VITE_* settings (e.g. VITE_ADMIN_URL) from the project-root .env.
  envDir: import.meta.dirname,
  plugins: [react(), tailwindcss(), generatedContent(), githubPagesFallback()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'client/src') },
  },
  server: { port: 5173 },
  build: {
    outDir: '../dist/static',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
});
