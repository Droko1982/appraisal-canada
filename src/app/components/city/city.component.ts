import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { ORG, SeoService } from '../../services/seo.service';
import type { CityCopy, CityDoc, CityRef, Faq, ProvinceCopy, ProvinceDoc } from '../../data/types';
import { CITY_INDEX } from '../../data/generated/cities';
import { REGION_LINKS } from '../../data/generated/slugs';
import { PROVINCES } from '../../data/generated/provinces';
import { SERVICE_INDEX } from '../../data/generated/services';
import { isInfoOnly } from '../../data/business';
import { FaqComponent } from '../shared/faq.component';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuebecNoticeComponent } from '../shared/quebec-notice.component';
import { QuoteFormComponent } from '../shared/quote-form.component';

/** /appraisal/<city>/ — all copy comes from src/content/cities/<slug>.json. */
@Component({
  selector: 'app-city',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, FaqComponent, QuebecNoticeComponent],
  templateUrl: './city.component.html',
})
export class CityComponent {
  public L = inject(LanguageService);
  readonly city: CityDoc = inject(ActivatedRoute).snapshot.data['city'];
  readonly c: CityCopy = this.city[this.L.lang()];
  readonly provinceDoc: ProvinceDoc = PROVINCES.find(p => p.slug === this.city.province)!;
  readonly prov: ProvinceCopy = this.provinceDoc[this.L.lang()];
  /** A province where we take no requests for now: the page is information only. */
  readonly infoOnly = isInfoOnly(this.city.province);
  readonly region = REGION_LINKS.find(r => r.slug === this.city.region);
  readonly services = SERVICE_INDEX;
  /** Nearby cities we take requests for, then those of an information-only province, listed apart. */
  readonly nearby: CityRef[];
  readonly nearbyInfo: CityRef[];
  readonly faq: Faq[];
  readonly crumbs: { name: string; path?: string }[];
  readonly at = this.L.fr ? (this.c.at ?? `à ${this.c.name}`) : `in ${this.c.name}`;
  readonly title = this.infoOnly
    ? (this.L.fr ? `Évaluation immobilière ${this.at} : ce qu’il faut savoir` : `Real Estate Appraisal in ${this.c.name}: What to Know`)
    : (this.L.fr ? `Évaluation immobilière ${this.at}` : `Real Estate Appraisal in ${this.c.name}`);

  constructor() {
    const fr = this.L.fr, name = this.c.name;
    // Closest first (hand-picked), then others in the province so small markets still get linked.
    const picked = this.city.near.map(s => CITY_INDEX.find(x => x.slug === s)).filter((x): x is CityRef => !!x);
    const rest = CITY_INDEX.filter(x => x.province === this.city.province && x.slug !== this.city.slug && !picked.includes(x));
    const near = [...picked, ...rest].slice(0, Math.max(8, picked.length));
    this.nearby = near.filter(x => !isInfoOnly(x.province));
    this.nearbyInfo = near.filter(x => isInfoOnly(x.province));
    this.faq = this.c.faq ?? [];
    this.crumbs = [
      { name: fr ? 'Évaluations par ville' : 'Appraisals by city', path: '/appraisal' },
      { name: this.prov.name, path: `/appraisal/${this.city.province}` },
      { name },
    ];
    const seo = inject(SeoService);
    if (this.infoOnly) {
      // No offer, no quote, no area served: only what the page explains.
      const title = fr ? this.title : `${name} Real Estate Appraisal: What to Know`;
      seo.page({
        title: title.length <= 56 ? `${title} | Appraisal Canada` : title,
        desc: fr
          ? `Ce que l’évaluateur regarde ${this.at} : marché local, types de propriétés, documents. Information seulement : aucune demande acceptée au Québec pour le moment.`
          : `What an appraiser looks at in ${name}, ${this.prov.name}: the local market, property types and papers to gather. Information only: no requests in Quebec right now.`,
        crumbs: this.crumbs, faq: this.faq,
      });
      return;
    }
    const desc = fr
      ? `Évaluation résidentielle, commerciale et de terrains ${this.at}, par des évaluateurs désignés AACI et CRA. Soumission gratuite, en français ou en anglais.`
      : `Residential, commercial and land appraisals in ${name}, ${this.prov.name}, by independent AACI and CRA designated appraisers. Free quote, no obligation.`;
    seo.page({
      title: fr ? `${this.title} | Appraisal Canada` : `${name} Real Estate Appraisal | Appraisal Canada`,
      desc, crumbs: this.crumbs, faq: this.faq,
      graph: [{
        '@type': 'Service', name: this.title, serviceType: fr ? 'Évaluation immobilière' : 'Real estate appraisal', description: desc,
        provider: ORG,
        areaServed: { '@type': 'City', name, containedInPlace: { '@type': 'AdministrativeArea', name: this.prov.name } },
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: fr ? 'Services d’évaluation' : 'Appraisal services',
          itemListElement: SERVICE_INDEX.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[this.L.lang()].name } })),
        },
      }],
    });
  }
}
