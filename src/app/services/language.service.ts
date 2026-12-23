import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT, Location } from '@angular/common';
import { Router, RoutesRecognized } from '@angular/router';
import { filter } from 'rxjs';
import { DICT } from './dictionary';
import { Lang, SITE_URL, absolute, langOf, localize, toEnglish, toFrench } from './paths';
import { isInfoOnly } from '../data/business';
import { ARTICLE_PROVINCE, PROVINCE_CITIES } from '../data/generated/slugs';

export type { Lang } from './paths';

/**
 * Language of the current page, taken from its URL (see paths.ts), plus the
 * shared dictionary. Nothing is stored or auto-detected: a French page is a
 * different URL, prerendered in French, that search engines can index.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private doc = inject(DOCUMENT);
  private path = signal(inject(Location).path() || '/');
  readonly lang = signal<Lang>(langOf(this.path()));

  constructor() {
    // Set before the new route's components are created, so they render once, in the right language.
    inject(Router).events.pipe(filter((e): e is RoutesRecognized => e instanceof RoutesRecognized)).subscribe(e => {
      const url = e.urlAfterRedirects.split(/[?#]/)[0];
      this.path.set(url);
      this.lang.set(langOf(url));
      this.doc.documentElement.lang = `${this.lang()}-CA`;
    });
    this.doc.documentElement.lang = `${this.lang()}-CA`;
  }

  get fr(): boolean { return this.lang() === 'fr'; }

  /**
   * The current page is about a province where we take no requests for now (a province page, one of
   * its cities or an article about it). The header and footer then leave out their calls to action.
   * Read from the URL, which is set before the page's components are created.
   */
  readonly infoOnly = computed(() => {
    const [section, slug] = toEnglish(this.path()).split('/').filter(Boolean);
    if (!slug) { return false; }
    if (section === 'resources') { return isInfoOnly(ARTICLE_PROVINCE[slug]); }
    if (section !== 'appraisal') { return false; }
    return isInfoOnly(PROVINCE_CITIES[slug] ? slug : Object.keys(PROVINCE_CITIES).find(p => PROVINCE_CITIES[p].includes(slug)));
  });

  /** Router path of an English route in the current language: link('/services'). */
  link(enPath: string): string { return localize(enPath, this.lang()); }

  /** Public path of the current page, for same-page anchors (<base href="/"> breaks a bare "#id"). */
  here(): string { return absolute(this.path()).slice(SITE_URL.length); }

  /** The same page in the other language, for the header switch. */
  other(): { lang: Lang; label: string; path: string } {
    const en = toEnglish(this.path());
    return this.fr
      ? { lang: 'en', label: 'English', path: en }
      : { lang: 'fr', label: 'Français', path: toFrench(en) };
  }

  /** Translate a key for the active language. Falls back to English, then to the key itself. */
  t(key: string): string {
    return DICT[this.lang()][key] ?? DICT.en[key] ?? key;
  }

  /** A province's name in lists and headings, flagged when its pages are information only (data/business.ts). */
  province(slug: string, name: string): string {
    return isInfoOnly(slug) ? this.t('qc_heading') : name;
  }

  /** Business WhatsApp line (Ontario / GTA). */
  readonly whatsappNumber = '19053676998';

  /** wa.me link opening a chat with a pre-filled message in the page's language. */
  whatsappUrl(): string {
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(this.t('wa_msg'))}`;
  }
}
