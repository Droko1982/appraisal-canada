import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT, Location } from '@angular/common';
import { Router, RoutesRecognized } from '@angular/router';
import { filter } from 'rxjs';
import { DICT } from './dictionary';
import { Lang, SITE_URL, absolute, langOf, localize, toEnglish, toFrench } from './paths';
import { isInfoOnly } from '../data/business';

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
