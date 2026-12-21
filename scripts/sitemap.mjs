// Writes dist sitemap.xml: both languages, reciprocal alternates, lastmod = last commit of each page's content.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { DIST, pages, toFrench, url } from './lib.mjs';

const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { encoding: 'utf8', maxBuffer: 64e6 });
const last = new Map();
let date = '';
for (const line of git('log', '--format=@%cs', '--name-only').split('\n')) {
  if (line.startsWith('@')) { date = line.slice(1); } else if (line && !last.has(line)) { last.set(line, date); }
}
const today = new Date().toISOString().slice(0, 10);
for (const l of git('status', '--porcelain', '-uall').split('\n')) if (l) last.set(l.slice(3).replace(/^"|"$/g, ''), today);
const lastmod = files => [...last].filter(([f]) => files.some(x => f === x || f.startsWith(x + '/'))).map(([, d]) => d).sort().pop();

const entry = (loc, en, fr, mod) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${mod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en-CA" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="fr-CA" href="${fr}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>
  </url>`;
const body = pages.flatMap(p => {
  const en = url(p.path), fr = url(toFrench(p.path)), mod = lastmod(p.files);
  if (!mod) { throw new Error(`No git date for ${p.path}: ${p.files}`); }
  return [entry(en, en, fr, mod), entry(fr, en, fr, mod)];
});
fs.writeFileSync(`${DIST}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body.join('\n')}
</urlset>
`);
console.log(`sitemap: ${body.length} URLs`);
