# appraisalcanada.ca

Bilingual (EN / FR) static site: Angular 17, prerendered, served by GitHub Pages from the `gh-pages` branch.

## Build

```
node scripts/build.mjs
```

It runs, in order: `generate.mjs` (content → typed data and routes), `ng build` (prerender), `sitemap.mjs`, `verify.mjs`
(canonical, hreflang, titles, JSON-LD, broken links, orphan pages, similarity between cities). It fails if any check fails.
`npm run build` does the same, except where the folder path contains `&` (npm scripts break there).

## Content

Everything editable is in `src/content/` (one JSON file per page, both languages). `node scripts/check-content.mjs [slug…]` checks it.

- `cities/`, `regions/`: `"published": false` keeps a page out of the site. `INCLUDE_DRAFTS=1` includes drafts in a local build.
- `services/`, `articles/`: `claims` lists legal and tax statements with their source. It is never shipped. `node scripts/claims.mjs` prints them all.
- `testimonials.json`: real testimonials only. The block is hidden while it is empty.

The URL decides the language (`src/app/services/paths.ts`). A new section must also be added to `scripts/lib.mjs`.

`CONTENT-TODO.md` lists what the owner has to confirm; `content-plan.md` is the editorial plan.

## Deploy

Copy `dist/quote_appraisal/browser/` onto the `gh-pages` branch, keeping `CNAME` and `.nojekyll`. `firebase.json` is a leftover: never run `firebase deploy`.
