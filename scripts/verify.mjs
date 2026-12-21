// Checks the built site as a crawler sees it. Exits 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import { DIST, SITE, file, pages, toFrench, url } from './lib.mjs';

const problems = [];
const bad = (p, m) => problems.push(`${p}: ${m}`);
const text = h => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z#0-9]+;/g, "'");
const words = s => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const attr = (tag, a) => tag.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];

const expected = new Map(); // path -> {en, fr, lang}
for (const { path: en } of pages) {
  const fr = toFrench(en);
  expected.set(en, { en, fr, lang: 'en' });
  expected.set(fr, { en, fr, lang: 'fr' });
}
const exists = p => fs.existsSync(path.join(DIST, p)) && (!p.endsWith('/') || fs.existsSync(path.join(DIST, p, 'index.html')));
const seen = { title: new Map(), description: new Map() };
const html = new Map();
const linked = new Set();

for (const [p, e] of expected) {
  if (!fs.existsSync(file(p))) { bad(p, 'not prerendered'); continue; }
  const h = fs.readFileSync(file(p), 'utf8');
  html.set(p, h);
  const head = h.slice(0, h.indexOf('</head>'));
  const links = [...head.matchAll(/<link [^>]*>/g)].map(m => m[0]);
  if (attr(h.match(/<html[^>]*>/)[0], 'lang') !== `${e.lang}-CA`) bad(p, 'wrong html lang');
  const canon = links.filter(l => attr(l, 'rel') === 'canonical').map(l => attr(l, 'href'));
  if (canon.length !== 1 || canon[0] !== url(p)) bad(p, `canonical ${canon}`);
  const alt = Object.fromEntries(links.filter(l => attr(l, 'hreflang')).map(l => [attr(l, 'hreflang'), attr(l, 'href')]));
  if (JSON.stringify(Object.entries(alt).sort()) !== JSON.stringify(Object.entries({ 'en-CA': url(e.en), 'fr-CA': url(e.fr), 'x-default': url(e.en) }).sort())) bad(p, `hreflang ${JSON.stringify(alt)}`);
  if (!head.includes(`property="og:locale" content="${e.lang}_CA"`)) bad(p, 'og:locale');
  if (!head.includes(`property="og:url" content="${url(p)}"`)) bad(p, 'og:url');

  const title = head.match(/<title>([^<]*)/)?.[1] ?? '';
  const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  for (const [k, v, max] of [['title', title, 75], ['description', desc, 175]]) {
    if (!v) bad(p, `no ${k}`);
    if (v.length > max) bad(p, `${k} is ${v.length} chars`);
    if (seen[k].has(v)) bad(p, `same ${k} as ${seen[k].get(v)}`);
    seen[k].set(v, p);
  }
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) bad(p, 'needs exactly one h1');

  const visible = words(text(h.slice(h.indexOf('<body')))).join(' ');
  const types = [];
  for (const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let j; try { j = JSON.parse(m[1]); } catch { bad(p, 'invalid JSON-LD'); continue; }
    for (const n of j['@graph'] ?? [j]) {
      types.push(n['@type']);
      if (n['@type'] === 'BreadcrumbList') for (const i of n.itemListElement) if (!expected.has(i.item.replace(SITE, '').replace(/(.)\/$/, '$1'))) bad(p, `breadcrumb ${i.item}`);
      if (n['@type'] === 'FAQPage') for (const q of n.mainEntity) for (const t of [q.name, q.acceptedAnswer.text]) if (!visible.includes(words(t).join(' '))) bad(p, `FAQ not visible: ${t.slice(0, 50)}`);
      if (JSON.stringify(n).includes('aggregateRating')) bad(p, 'aggregateRating');
    }
  }
  if (e.en !== '/' && !types.includes('BreadcrumbList')) bad(p, 'no BreadcrumbList');

  for (const m of h.matchAll(/<a [^>]*href="([^"]*)"[^>]*>/g)) {
    const href = m[1];
    if (/^(https?:|tel:|mailto:)/.test(href)) continue;
    const [clean, hash] = href.split('#'); const target = clean.split('?')[0] || p;
    if (href === '#main') continue;
    if (!target.startsWith('/')) { bad(p, `relative link ${href}`); continue; }
    if (!target.endsWith('/') && clean) bad(p, `link without trailing slash ${href}`);
    if (!exists(target)) bad(p, `broken link ${href}`);
    linked.add(target.replace(/(.)\/$/, '$1'));
    if (hash && target.replace(/(.)\/$/, '$1') === p && !h.includes(`id="${hash}"`)) bad(p, `no #${hash}`);
    const isFr = /^\/fr(\/|$)/.test(target), isSwitch = /hreflang=/.test(m[0]);
    if (!isSwitch && isFr !== (e.lang === 'fr')) bad(p, `link to other language ${href}`);
  }
  for (const m of h.matchAll(/(?:src|srcset)="(assets\/[^" ]+)/g)) if (!fs.existsSync(path.join(DIST, m[1]))) bad(p, `missing ${m[1]}`);
  if (/español|espagnol|Spanish/i.test(text(h))) bad(p, 'mentions Spanish');
  // Correct only inside the name of Quebec's professional order.
  if (/évaluat(eur|rice)s? agréée?s?/i.test(text(h).replace(/Ordre des évaluateurs agréés du Québec/gi, ''))) bad(p, 'évaluateur agréé');
}
for (const p of expected.keys()) if (!linked.has(p)) bad(p, 'orphan page (no internal link)');

// Nothing prerendered that is not in the page list (drafts, stray routes).
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? walk(`${d}/${x.name}`) : x.name === 'index.html' ? [d.slice(DIST.length) || '/'] : []);
for (const p of walk(DIST)) if (!expected.has(p)) bad(p, 'built but not in the page list');
const sm = [...fs.readFileSync(`${DIST}/sitemap.xml`, 'utf8').matchAll(/<loc>([^<]*)/g)].map(m => m[1]);
if (sm.length !== expected.size || sm.some(u => !expected.has(u.replace(SITE, '').replace(/(.)\/$/, '$1')))) bad('sitemap', 'does not match the page list');

// City pages: length and phrases shared with the most similar city, over the whole <main>.
const cityPages = pages.filter(p => p.files[0].startsWith('src/content/cities/')).map(p => p.path);
for (const lang of ['en', 'fr']) {
  const W = {}, G = {};
  for (const c of cityPages) {
    const h = html.get(lang === 'fr' ? toFrench(c) : c); if (!h) continue;
    const w = words(text(h.slice(h.indexOf('<main'), h.indexOf('</main>')))); W[c] = w.length; G[c] = new Set();
    for (let i = 0; i + 5 <= w.length; i++) G[c].add(w.slice(i, i + 5).join(' '));
  }
  const ks = Object.keys(G), res = ks.map(k => {
    let b = [0, '']; for (const j of ks) if (j !== k) { let n = 0; for (const g of G[k]) if (G[j].has(g)) n++; if (n / G[k].size > b[0]) b = [n / G[k].size, j]; }
    return [k, ...b];
  }).sort((a, b) => b[1] - a[1]);
  const n = Object.values(W).sort((a, b) => a - b);
  if (res.length) console.log(`cities ${lang}: ${n[0]}–${n.at(-1)} words (median ${n[n.length >> 1]}); shared phrases worst ${(res[0][1] * 100).toFixed(1)}% (${res[0][0]} / ${res[0][2]}), median ${(res[res.length >> 1][1] * 100).toFixed(1)}%`);
  for (const r of res) if (r[1] >= .4) bad(r[0], `${lang}: ${(r[1] * 100).toFixed(0)}% shared with ${r[2]}`);
}
console.log(`verify: ${html.size} pages, ${problems.length} problem(s)`);
const kinds = {}; for (const x of problems) { const k = x.replace(/^[^:]*: /, '').slice(0, 24); (kinds[k] ??= []).push(x); }
for (const v of Object.values(kinds)) { v.slice(0, 4).forEach(x => console.log('  ✗', x)); if (v.length > 4) console.log(`    …and ${v.length - 4} more like this`); }
process.exit(problems.length ? 1 : 0);
