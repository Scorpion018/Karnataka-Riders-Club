/**
 * Scheduled-run guard: compares the live sheet with the deployed site and tells
 * the workflow whether a rebuild is needed (writes changed=true|false).
 *
 * Usage: npm run check   (needs SITE_URL and the Google settings)
 */
import fs from 'node:fs';
import { contentHash, loadSheets } from './sources.js';

async function main() {
  const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '');
  const { sheets } = await loadSheets();
  const hash = contentHash(sheets);

  let deployed = '';
  if (siteUrl) {
    try {
      const res = await fetch(`${siteUrl}/data/version.json`, { cache: 'no-store' });
      if (res.ok) deployed = ((await res.json()) as { contentHash?: string }).contentHash ?? '';
    } catch {
      // Not deployed yet or unreachable: build.
    }
  }

  const changed = hash !== deployed;
  console.log(changed ? '[static] Sheet changed since the last deployment; rebuilding.' : '[static] No sheet changes; skipping the build.');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}

main().catch((err: unknown) => {
  console.error(`[static] Check failed: ${(err as Error).message}`);
  // Build anyway so a transient error never blocks updates.
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'changed=true\n');
});
