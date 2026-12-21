import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { SeoService } from '../../services/seo.service';
import { ARTICLE_INDEX } from '../../data/generated/articles';
import { PageHeroComponent } from '../shared/page-hero.component';

@Component({
  selector: 'app-resources',
  standalone: true,
  imports: [RouterLink, PageHeroComponent],
  template: `
<app-page-hero [title]="title" [sub]="sub" [cta]="false" [crumbs]="[{ name: L.t('nav_resources') }]" />
<div class="body">
  <div class="cards2 linkcards">
    @for (a of articles; track a.slug) {
    <a [routerLink]="L.link('/resources/' + a.slug)">
      <h2>{{ a[L.lang()].title }}</h2><p>{{ a[L.lang()].description }}</p><span class="meta">{{ a.minutes }} {{ L.t('min_read') }}</span>
    </a>
    }
  </div>
  <p class="center"><a [routerLink]="L.link('/contact')" class="c-btn c-btn-gold">{{ L.t('hero_cta') }}</a></p>
</div>`,
})
export class ResourcesComponent {
  public L = inject(LanguageService);
  readonly articles = ARTICLE_INDEX;
  readonly title = this.L.fr ? 'Ressources et guides sur l’évaluation immobilière' : 'Appraisal Resources & Guides';
  readonly sub = this.L.fr ? 'Des réponses claires sur l’évaluation immobilière au Canada.' : 'Clear answers about real estate appraisal in Canada.';

  constructor() {
    inject(SeoService).page({
      title: this.L.fr ? 'Guides sur l’évaluation immobilière | Appraisal Canada' : 'Appraisal Resources & Guides | Appraisal Canada',
      desc: this.L.fr
        ? 'Guides sur l’évaluation immobilière au Canada : honoraires, succession, séparation, gains en capital, refinancement, terrains et désignations AACI et CRA.'
        : 'Guides on real estate appraisal in Canada: fees, estates, separation, capital gains, refinancing, land and the AACI and CRA designations.',
      crumbs: [{ name: this.L.t('nav_resources') }],
    });
  }
}
