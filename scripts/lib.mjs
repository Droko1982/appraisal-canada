// Same EN -> FR path table as src/app/services/paths.ts (verify.mjs fails if they drift apart).
import fs from 'node:fs';
export const SITE = 'https://appraisalcanada.ca';
export const DIST = 'dist/quote_appraisal/browser';
export const { pages, slugFr } = JSON.parse(fs.readFileSync('.angular/pages.json', 'utf8'));
const FR = { services: 'services', contact: 'contact', about: 'a-propos', appraisers: 'evaluateurs', resources: 'ressources', privacy: 'confidentialite', appraisal: 'evaluation-immobiliere', areas: 'regions' };
export const toFrench = en => {
  const [section, slug] = en.split('/').filter(Boolean);
  return ['/fr', section && FR[section], slug && (slugFr[section]?.[slug] ?? slug)].filter(Boolean).join('/');
};
export const url = p => SITE + (p === '/' ? '/' : `${p}/`);
export const file = p => `${DIST}${p === '/' ? '' : p}/index.html`;
