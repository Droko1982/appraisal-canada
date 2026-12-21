import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import type { Faq } from '../data/types';
import { Lang, SITE_URL, absolute, langOf, toEnglish, toFrench } from './paths';

export const ORG = { '@id': `${SITE_URL}/#organization` };

export interface PageSeo {
  title: string;
  desc: string;
  type?: 'website' | 'article';
  /** Trail after "Home", English paths; the last item is the page itself (path optional). */
  crumbs?: { name: string; path?: string }[];
  /** Questions that are visible on the page (Google requires markup to match). */
  faq?: Faq[];
  /** Extra schema.org nodes for this page. */
  graph?: object[];
}

/**
 * Everything in <head> that depends on the page, written from one place so each
 * prerendered URL gets its own title, canonical, hreflang pair and structured data.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private titleSvc = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  private router = inject(Router);

  page(p: PageSeo): string {
    // Components are created before NavigationEnd, so router.url may still be the previous page.
    const nav = this.router.getCurrentNavigation();
    const path = (nav?.finalUrl ?? nav?.extractedUrl ? this.router.serializeUrl((nav!.finalUrl ?? nav!.extractedUrl)) : this.router.url).split(/[?#]/)[0];
    const lang: Lang = langOf(path);
    const en = toEnglish(path);
    const url = absolute(path);

    this.titleSvc.setTitle(p.title);
    this.meta.updateTag({ name: 'description', content: p.desc });
    const og: { [k: string]: string } = {
      'og:title': p.title, 'og:description': p.desc, 'og:url': url, 'og:type': p.type ?? 'website',
      'og:locale': lang === 'fr' ? 'fr_CA' : 'en_CA', 'og:locale:alternate': lang === 'fr' ? 'en_CA' : 'fr_CA',
    };
    for (const k of Object.keys(og)) { this.meta.updateTag({ property: k, content: og[k] }); }
    this.meta.updateTag({ name: 'twitter:title', content: p.title });
    this.meta.updateTag({ name: 'twitter:description', content: p.desc });

    this.link('canonical', url);
    this.link('alternate', absolute(en), 'en-CA');
    this.link('alternate', absolute(toFrench(en)), 'fr-CA');
    this.link('alternate', absolute(en), 'x-default');

    const graph: object[] = [...(p.graph ?? [])];
    if (p.crumbs?.length) {
      const items = [{ name: lang === 'fr' ? 'Accueil' : 'Home', path: '/' }, ...p.crumbs];
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: items.map((c, i) => ({
          '@type': 'ListItem', position: i + 1, name: c.name,
          item: c.path ? absolute(lang === 'fr' ? toFrench(c.path) : c.path) : url,
        })),
      });
    }
    if (p.faq?.length) {
      graph.push({
        '@type': 'FAQPage', inLanguage: `${lang}-CA`,
        mainEntity: p.faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
      });
    }
    this.jsonLd(graph);
    return url;
  }

  private link(rel: string, href: string, hreflang?: string): void {
    const sel = `link[rel="${rel}"]` + (hreflang ? `[hreflang="${hreflang}"]` : '');
    let el = this.doc.head.querySelector(sel);
    if (!el) {
      el = this.doc.createElement('link');
      el.setAttribute('rel', rel);
      if (hreflang) { el.setAttribute('hreflang', hreflang); }
      this.doc.head.appendChild(el);
    }
    el.setAttribute('href', href);
  }

  /** One keyed block per page, replaced on navigation, so nothing from the previous page is left behind. */
  private jsonLd(graph: object[]): void {
    let s = this.doc.getElementById('ld-page');
    if (!graph.length) { s?.remove(); return; }
    if (!s) {
      s = this.doc.createElement('script');
      s.id = 'ld-page';
      s.setAttribute('type', 'application/ld+json');
      this.doc.head.appendChild(s);
    }
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }
}
