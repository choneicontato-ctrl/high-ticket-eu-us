import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const INDEXNOW_KEY = '4f8a2c9e1b7d3a6f5e0c8d2a9b4e7f1c';
const sites = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites.json'), 'utf8'));
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const wranglerBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

for (const site of sites) {
  if (accountId && apiToken) {
    try {
      await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: site.slug, production_branch: 'production' }),
      });
    } catch {}
  }
  execFileSync(wranglerBin, ['--yes', 'wrangler', 'pages', 'deploy', path.join('dist', site.slug), `--project-name=${site.slug}`, '--branch=production'], { stdio: 'inherit' });
  try { await fetch(`https://api.indexnow.org/indexnow?url=https://${site.slug}.pages.dev/&key=${INDEXNOW_KEY}`); } catch {}
}
