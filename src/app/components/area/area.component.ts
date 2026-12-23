import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { ORG, SeoService } from '../../services/seo.service';
import { absolute, localize } from '../../services/paths';
import type { CityRef, Source } from '../../data/types';
import { CITY_INDEX } from '../../data/generated/cities';
import { CITY_BLURBS } from '../../data/generated/city-blurbs';
import { REGION_LINKS } from '../../data/generated/slugs';
import { PROVINCES } from '../../data/generated/provinces';
import { REGIONS } from '../../data/generated/regions';
import { SERVICE_INDEX } from '../../data/generated/services';
import { isInfoOnly } from '../../data/business';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuebecNoticeComponent } from '../shared/quebec-notice.component';
import { QuoteFormComponent } from '../shared/quote-form.component';
import { TrustComponent } from '../shared/trust.component';

/** Index of all cities (/appraisal/), one page per province and the regional hubs. */
@Component({
  selector: 'app-area',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, TrustComponent, QuebecNoticeComponent],
  templateUrl: './area.component.html',
})
export class AreaComponent {
  public L = inject(LanguageService);
  private data = inject(ActivatedRoute).snapshot.data;
  readonly kind: 'all' | 'province' | 'region' = this.data['kind'];
  /** A province where we take no requests for now: the page is information only. */
  readonly infoOnly = this.kind === 'province' && isInfoOnly(this.data['slug']);
  readonly services = SERVICE_INDEX;
  readonly blurbs = CITY_BLURBS;
  readonly groups = PROVINCES.map(p => ({ slug: p.slug, copy: p[this.L.lang()], cities: CITY_INDEX.filter(c => c.province === p.slug) }));
  at = ''; title = ''; sub = ''; name = ''; note = ''; overview = '';
  /** Regional pages to link to: those of this province, or every other one. */
  regions = REGION_LINKS.filter(r => r.slug !== this.data['slug']);
  sources: Source[] = [];
  crumbs: { name: string; path?: string }[] = [];
  cities: CityRef[] = CITY_INDEX;

  constructor() {
    const fr = this.L.fr, lang = this.L.lang(), slug: string = this.data['slug'];
    const root = fr ? 'Évaluations par ville' : 'Appraisals by city';
    let desc: string;
    if (this.kind === 'province') {
      const p = PROVINCES.find(x => x.slug === slug)!;
      const c = p[lang];
      this.name = c.name; this.at = c.at; this.note = c.note; this.sub = c.intro; this.sources = p.sources;
      this.regions = REGION_LINKS.filter(r => r.province === slug);
      this.cities = CITY_INDEX.filter(x => x.province === slug);
      this.crumbs = [{ name: root, path: '/appraisal' }, { name: c.name }];
      const list = this.cities.slice(0, 4).map(x => x[lang]).join(', ');
      if (this.infoOnly) {
        this.title = fr ? `Évaluation immobilière ${c.at} : ce qu’il faut savoir` : `Real Estate Appraisal ${c.at}: What to Know`;
        desc = fr
          ? `Comment se fait l’évaluation immobilière ${c.at} : ${list}. Information seulement : aucune demande acceptée au Québec pour le moment.`
          : `How property is appraised ${c.at}: ${list}. Information only: we are not taking requests in Quebec right now.`;
      } else {
        this.title = fr ? `Évaluation immobilière ${c.at}` : `Real Estate Appraisal ${c.at}`;
        desc = fr
          ? `Évaluation immobilière ${c.at} : ${list}. Évaluateurs désignés AACI et CRA, soumission gratuite.`
          : `Real estate appraisals ${c.at}: ${list}. Independent AACI and CRA designated appraisers. Free quote, no obligation.`;
      }
    } else if (this.kind === 'region') {
      const c = REGIONS.find(x => x.slug === slug)![lang];
      this.name = c.name; this.title = c.title; this.sub = c.sub ?? ''; this.overview = c.intro;
      this.cities = CITY_INDEX.filter(x => x.region === slug);
      const prov = PROVINCES.find(x => x.slug === this.cities[0].province)!;
      this.crumbs = [{ name: root, path: '/appraisal' }, { name: prov[lang].name, path: `/appraisal/${prov.slug}` }, { name: c.name }];
      desc = fr
        ? `${c.title} : ${this.cities.slice(0, 3).map(x => x.fr).join(', ')}. Évaluateurs désignés AACI et CRA. Soumission gratuite.`
        : `${c.title}: ${this.cities.slice(0, 5).map(x => x.en).join(', ')}. AACI and CRA designated appraisers. Free quote.`;
    } else {
      this.title = fr ? 'Évaluation immobilière par ville et par province' : 'Real Estate Appraisals by City and Province';
      this.sub = fr
        ? 'Choisissez votre ville pour voir ce qui compte dans l’évaluation d’une propriété à cet endroit, puis demandez une soumission gratuite.'
        : 'Pick your city to see what matters when a property is valued there, then ask for a free quote.';
      this.crumbs = [{ name: root }];
      desc = fr
        ? `Pages locales pour ${CITY_INDEX.length} villes canadiennes, regroupées par province. Évaluateurs désignés AACI et CRA, soumission gratuite.`
        : `Local appraisal pages for ${CITY_INDEX.length} Canadian cities, grouped by province. AACI and CRA designated appraisers, free quote.`;
    }
    inject(SeoService).page({
      title: this.title.length <= 48 ? `${this.title} | Appraisal Canada` : this.title, desc, crumbs: this.crumbs,
      graph: [
        // No Service, and so no area served, where we take no requests.
        ...(this.kind === 'all' || this.infoOnly ? [] : [{
          '@type': 'Service', name: this.title, serviceType: fr ? 'Évaluation immobilière' : 'Real estate appraisal', provider: ORG,
          areaServed: { '@type': 'AdministrativeArea', name: this.name },
        }]),
        {
          '@type': 'ItemList', name: this.title,
          itemListElement: this.cities.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[lang], url: absolute(localize(`/appraisal/${c.slug}`, lang)) })),
        },
      ],
    });
  }
}
