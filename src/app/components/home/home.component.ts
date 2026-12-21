import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { SeoService } from '../../services/seo.service';
import { CITY_INDEX } from '../../data/generated/cities';
import { PROVINCE_LINKS } from '../../data/generated/slugs';
import { SERVICE_INDEX } from '../../data/generated/services';
import { ARTICLE_INDEX } from '../../data/generated/articles';
import { FaqComponent } from '../shared/faq.component';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuoteFormComponent } from '../shared/quote-form.component';
import { TrustComponent } from '../shared/trust.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, TrustComponent, FaqComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  public L = inject(LanguageService);
  readonly services = SERVICE_INDEX;
  readonly articles = ARTICLE_INDEX.slice(0, 4);
  readonly provinces = PROVINCE_LINKS.map(p => ({ ...p, cities: CITY_INDEX.filter(c => c.province === p.slug) }));
  readonly badges = ['certificate', 'scale-balanced', 'handshake', 'language', 'circle-check'];
  readonly faq = [1, 2, 3, 4, 5, 6].map(n => ({ q: this.L.t(`faq_q${n}`), a: this.L.t(`faq_a${n}`) }));

  constructor() {
    inject(SeoService).page(this.L.fr ? {
      title: 'Évaluation immobilière au Canada | Soumission gratuite',
      desc: 'Soumission gratuite pour une évaluation immobilière résidentielle ou commerciale partout au Canada. Évaluateurs indépendants désignés AACI et CRA, normes NUPPEC.',
      faq: this.faq,
    } : {
      title: 'Real Estate Appraisal Canada | Free Quotes Nationwide',
      desc: 'Free quotes for residential and commercial real estate appraisals across Canada. Independent AACI and CRA designated appraisers, CUSPAP standards, English and French.',
      faq: this.faq,
    });
  }
}
