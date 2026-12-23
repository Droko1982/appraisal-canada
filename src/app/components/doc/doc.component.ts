import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { ORG, SeoService } from '../../services/seo.service';
import { SITE_URL } from '../../services/paths';
import type { CityRef, Doc, DocCopy, DocRef } from '../../data/types';
import { SERVICE_INDEX } from '../../data/generated/services';
import { ARTICLE_INDEX } from '../../data/generated/articles';
import { CITY_INDEX } from '../../data/generated/cities';
import { PROVINCE_LINKS } from '../../data/generated/slugs';
import { ARTICLE_SERVICES, MAIN_CITIES } from '../../data/related';
import { isInfoOnly } from '../../data/business';
import { FaqComponent } from '../shared/faq.component';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuebecNoticeComponent } from '../shared/quebec-notice.component';
import { QuoteFormComponent } from '../shared/quote-form.component';

/** Service pages (/services/<slug>/) and resource articles (/resources/<slug>/) share one layout. */
@Component({
  selector: 'app-doc',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, FaqComponent, QuebecNoticeComponent],
  templateUrl: './doc.component.html',
})
export class DocComponent {
  public L = inject(LanguageService);
  private data = inject(ActivatedRoute).snapshot.data;
  readonly isService = this.data['kind'] === 'services';
  readonly doc: Doc = this.data['doc'];
  readonly d: DocCopy = this.doc[this.L.lang()];
  /** About a province where we take no requests for now: information only. */
  readonly infoOnly = isInfoOnly(this.doc.province);
  readonly crumbs = [
    this.isService ? { name: this.L.t('nav_services'), path: '/services' } : { name: this.L.t('nav_resources'), path: '/resources' },
    { name: this.d.name ?? this.d.title },
  ];
  readonly services: DocRef[];
  readonly articles: DocRef[];
  readonly cities: CityRef[];
  /** Related cities in an information-only province, listed under their own heading. */
  readonly citiesInfo: CityRef[];
  readonly updated = this.doc.updated
    ? new Intl.DateTimeFormat(`${this.L.lang()}-CA`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(this.doc.updated)) : '';

  constructor() {
    const slug = this.doc.slug, lang = this.L.lang();
    const pick = <T extends { slug: string }>(list: T[], slugs: string[]) =>
      slugs.map(s => list.find(x => x.slug === s)).filter((x): x is T => !!x && x.slug !== slug);
    if (this.isService) {
      this.services = SERVICE_INDEX.filter(s => s.slug !== slug);
      this.articles = ARTICLE_INDEX.filter(a => (ARTICLE_SERVICES[a.slug] ?? []).includes(slug)).slice(0, 4);
    } else {
      const mine = ARTICLE_SERVICES[slug] ?? [];
      this.services = pick(SERVICE_INDEX, mine);
      const shared = (a: DocRef) => (ARTICLE_SERVICES[a.slug] ?? []).filter(s => mine.includes(s)).length;
      this.articles = ARTICLE_INDEX.filter(a => a.slug !== slug).sort((a, b) => shared(b) - shared(a)).slice(0, 4);
    }
    const cities = pick(CITY_INDEX, this.doc.cities?.length ? this.doc.cities : MAIN_CITIES);
    this.cities = cities.filter(c => !isInfoOnly(c.province));
    this.citiesInfo = cities.filter(c => isInfoOnly(c.province));

    const seo = inject(SeoService);
    const title = this.d.metaTitle ?? this.d.title;
    seo.page({
      title: title.length <= 47 && !title.includes('Appraisal Canada') ? `${title} | Appraisal Canada` : title,
      desc: this.d.description, type: this.isService ? 'website' : 'article', crumbs: this.crumbs, faq: this.d.faq,
      graph: [this.isService
        ? {
          '@type': 'Service', name: this.d.title, serviceType: this.d.name, description: this.d.description,
          // Every province and territory we take requests for, which is not the whole country.
          provider: ORG, areaServed: PROVINCE_LINKS.filter(p => !isInfoOnly(p.slug)).map(p => ({ '@type': 'AdministrativeArea', name: p[lang] })),
        }
        : {
          '@type': 'Article', headline: this.d.title, description: this.d.description, inLanguage: `${lang}-CA`,
          datePublished: this.doc.published, dateModified: this.doc.updated, image: `${SITE_URL}/assets/og.png`,
          author: { '@type': 'Organization', name: 'Appraisal Canada', url: `${SITE_URL}/about/` }, publisher: ORG,
        }],
    });
  }
}
