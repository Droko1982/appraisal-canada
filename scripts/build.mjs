// Full production build: content → Angular prerender → sitemap → checks.
// Calls node directly because npx breaks on this folder's path ("&" and spaces).
import { spawnSync } from 'node:child_process';
const run = (...a) => { const r = spawnSync(process.execPath, a, { stdio: 'inherit' }); if (r.status) process.exit(r.status); };
run('scripts/generate.mjs');
run('node_modules/@angular/cli/bin/ng.js', 'build');
run('scripts/sitemap.mjs');
run('scripts/verify.mjs');
