import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { ORG, SeoService } from '../../services/seo.service';
import { SERVICE_INDEX } from '../../data/generated/services';
import { PROVINCE_LINKS } from '../../data/generated/slugs';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuoteFormComponent } from '../shared/quote-form.component';
import { TrustComponent } from '../shared/trust.component';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, TrustComponent],
  templateUrl: './services.component.html',
})
export class ServicesComponent {
  public L = inject(LanguageService);
  readonly services = SERVICE_INDEX;
  readonly provinces = PROVINCE_LINKS;
  /** Offered through the full quote form, without a page of their own. */
  readonly others = this.L.fr
    ? ['Construction neuve et avancement des travaux', 'Machinerie et équipement', 'Contestation d’évaluation foncière', 'Expropriation et emprises', 'Loyer du marché', 'Vente forcée et reprise hypothécaire']
    : ['New construction and progress inspections', 'Machinery and equipment', 'Property tax assessment appeals', 'Expropriation and rights-of-way', 'Market rent', 'Power of sale and foreclosure'];

  constructor() {
    const fr = this.L.fr;
    inject(SeoService).page({
      title: fr ? 'Services d’évaluation immobilière | Appraisal Canada' : 'Real Estate Appraisal Services | Appraisal Canada',
      desc: fr
        ? 'Hypothèque, divorce, succession, gains en capital, commercial, terrain, assurance, réinstallation : l’évaluation adaptée à votre cas, partout au Canada, sauf au Québec.'
        : 'Mortgage, divorce, estate, capital gains, commercial, land, insurance and relocation appraisals: the right report for your situation, across Canada, except Quebec.',
      crumbs: [{ name: this.L.t('nav_services') }],
      graph: [{
        '@type': 'OfferCatalog', name: this.L.t('serv_title'), provider: ORG,
        itemListElement: SERVICE_INDEX.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[this.L.lang()].title } })),
      }],
    });
  }
}
