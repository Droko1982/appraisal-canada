// Prints every legal/tax claim recorded in src/content as a Markdown checklist for the owner's review.
import fs from 'node:fs';
for (const [d, base] of [['services', 'services'], ['articles', 'resources']]) for (const f of fs.readdirSync(`src/content/${d}`).sort()) {
  const x = JSON.parse(fs.readFileSync(`src/content/${d}/${f}`, 'utf8'));
  if (!x.claims?.length) continue;
  console.log(`\n**/${base}/${x.slug}/**\n`);
  for (const c of x.claims) console.log(`- [ ] ${c.claim} ([fuente](${c.url}))`);
}
