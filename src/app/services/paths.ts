import { SLUG_FR } from '../data/generated/slugs';

export type Lang = 'en' | 'fr';
export const SITE_URL = 'https://appraisalcanada.ca';

/**
 * The URL is the only thing that decides the language: /fr and everything under
 * it is French, the rest is English. These two functions are the single source of
 * truth for which French page mirrors which English one (menus, language switch,
 * hreflang). scripts/lib.mjs holds the same table for the sitemap and the checks.
 */
const FR: { [en: string]: string } = {
  '': '', services: 'services', contact: 'contact', about: 'a-propos', appraisers: 'evaluateurs',
  resources: 'ressources', privacy: 'confidentialite', appraisal: 'evaluation-immobiliere', areas: 'regions',
};
const EN = Object.fromEntries(Object.entries(FR).map(([en, fr]) => [fr, en]));

const clean = (path: string) => path.split(/[?#]/)[0].replace(/^\/|\/$/g, '');

export function langOf(path: string): Lang {
  return /^fr(\/|$)/.test(clean(path)) ? 'fr' : 'en';
}

/** '/services/x' -> '/fr/services/x-fr' (no trailing slash; the location strategy adds it). */
export function toFrench(enPath: string): string {
  const [section = '', slug] = clean(enPath).split('/');
  return ['/fr', FR[section], slug && (SLUG_FR[section]?.[slug] ?? slug)].filter(Boolean).join('/');
}

export function toEnglish(path: string): string {
  if (langOf(path) === 'en') { return '/' + clean(path); }
  const [, sectionFr = '', slugFr] = clean(path).split('/');
  const section = EN[sectionFr] ?? '';
  const table = SLUG_FR[section] ?? {};
  const slug = slugFr && (Object.keys(table).find(k => table[k] === slugFr) ?? slugFr);
  return '/' + [section, slug].filter(Boolean).join('/');
}

export function localize(enPath: string, lang: Lang): string {
  return lang === 'fr' ? toFrench(enPath) : '/' + clean(enPath);
}

/** GitHub Pages serves /x/ and redirects /x, so every public URL ends in a slash. */
export function absolute(path: string): string {
  const p = clean(path);
  return SITE_URL + (p ? `/${p}/` : '/');
}
