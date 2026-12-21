// Validates src/content/*.json: schema, length, forbidden claims and similarity between cities.
// Usage: node scripts/check-content.mjs [slug ...]   (no slugs = everything)
import fs from 'node:fs';
const only = new Set(process.argv.slice(2));
const read = d => fs.readdirSync(`src/content/${d}`).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(`src/content/${d}/${f}`, 'utf8')));
const words = s => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
let errors = 0;
const err = (id, m) => { errors++; console.log(`✗ ${id}: ${m}`); };
const want = id => !only.size || only.has(id);

// Things we never publish without the owner's confirmation.
const BANNED = [
  [/\$\s?\d|\d\s?\$/, 'dollar amount'],
  [/évaluat(eur|rice)s? agréée?s?/i, '"évaluateur agréé" is an OEAQ title'],
  [/\b(5|five|cinq)\+? (years|ans)\b/i, 'years-in-business claim'],
  [/\b(español|Spanish|espagnol)\b/i, 'Spanish service'],
];
const banned = (id, text, allow = []) => BANNED.forEach(([re, label]) => {
  if (!allow.includes(label) && re.test(text)) err(id, `${label}: "${text.match(new RegExp('.{0,30}' + re.source + '.{0,30}', re.flags))?.[0]}"`);
});

const cities = read('cities');
const slugs = new Set(cities.map(c => c.slug));
const cityText = (c, l) => {
  const x = c[l];
  return [x.blurb, x.market, (x.areas ?? []).join(' '), x.areasText, ...(x.types ?? []).flatMap(t => [t.t, t.d]),
    ...(x.context ?? []), ...(x.faq ?? []).flatMap(f => [f.q, f.a])].filter(Boolean).join('\n');
};
const grams = t => { const w = words(t), s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
const G = { en: {}, fr: {} };
for (const c of cities) for (const l of ['en', 'fr']) G[l][c.slug] = grams(cityText(c, l));

for (const c of cities.filter(c => want(c.slug))) {
  for (const l of ['en', 'fr']) {
    const id = `${c.slug}/${l}`, x = c[l];
    for (const k of ['areas', 'areasText', 'types', 'context', 'faq']) if (!x[k]?.length) err(id, `missing ${k}`);
    if (!x.faq) continue;
    if (x.areas.length < 5 || x.areas.length > 16) err(id, `areas: ${x.areas.length} (want 5–16)`);
    if (x.types.length < 3 || x.types.length > 5) err(id, `types: ${x.types.length} (want 3–5)`);
    if (x.faq.length < 3 || x.faq.length > 5) err(id, `faq: ${x.faq.length} (want 3–5)`);
    const n = words(cityText(c, l)).length;
    if (n < 600) err(id, `only ${n} words of own copy (want 600+)`);
    banned(id, cityText(c, l));
    let worst = [0, ''];
    for (const o of cities) if (o !== c && o[l].faq) {
      let k = 0; for (const g of G[l][c.slug]) if (G[l][o.slug].has(g)) k++;
      const r = k / G[l][c.slug].size; if (r > worst[0]) worst = [r, o.slug];
    }
    if (worst[0] > 0.08) err(id, `${(worst[0] * 100).toFixed(0)}% of its phrases also in ${worst[1]} (max 8%)`);
  }
  if ((c.near ?? []).length < 3) err(c.slug, 'near: want 3–8 slugs');
  for (const n of c.near ?? []) if (!slugs.has(n) || n === c.slug) err(c.slug, `near: unknown slug ${n}`);
}

for (const d of ['services', 'articles']) for (const a of read(d).filter(a => want(a.slug))) {
  if (!/^[a-z0-9-]+$/.test(a.slugFr ?? '')) err(a.slug, 'bad slugFr');
  for (const l of ['en', 'fr']) {
    const id = `${d}/${a.slug}/${l}`, x = a[l];
    if (!x) { err(id, 'missing'); continue; }
    for (const k of ['title', 'description', 'intro', 'sections']) if (!x[k]?.length) err(id, `missing ${k}`);
    if (x.description?.length > 165) err(id, `description ${x.description.length} chars (max 165)`);
    const t = [x.title, x.description, x.intro, ...x.sections.flatMap(s => [s.h, ...s.p]), ...(x.faq ?? []).flatMap(f => [f.q, f.a])].filter(Boolean).join('\n');
    const n = words(t).length;
    if (d === 'services' && (n < 750 || n > 1400)) err(id, `${n} words (want 750–1400)`);
    if (d === 'services' && !(x.faq?.length >= 3)) err(id, 'needs 3+ faq');
    banned(id, t, x.allow ?? []);
    if (/\[|\]|<|https?:/.test(t)) err(id, 'plain text only: no markup or URLs in copy');
  }
  if (a.en && a.fr && a.en.sections.length !== a.fr.sections.length) err(a.slug, 'EN/FR section count differs');
  for (const s of a.sources ?? []) if (!/^https:\/\//.test(s.url) || !s.en || !s.fr) err(a.slug, `bad source ${JSON.stringify(s)}`);
}
console.log(errors ? `${errors} problem(s)` : 'content OK');
process.exit(errors ? 1 : 0);
