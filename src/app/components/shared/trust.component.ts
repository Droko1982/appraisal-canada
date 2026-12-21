import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { TESTIMONIALS } from '../../data/generated/testimonials';

/** "How it works", "Why AIC-designated appraisers" and, once real ones exist, testimonials. */
@Component({
  selector: 'app-trust',
  standalone: true,
  imports: [RouterLink],
  template: `
<section class="block">
  <h2>{{ L.t('hiw_title') }}</h2>
  <ol class="cards3 steps">
    @for (n of [1, 2, 3]; track n) { <li><h3>{{ L.t('hiw_' + n + 't') }}</h3><p>{{ L.t('hiw_' + n + 'd') }}</p></li> }
  </ol>
</section>
<section class="block">
  <h2>{{ L.t('aic_title') }}</h2>
  <ul class="cards3">
    @for (n of [1, 2, 3]; track n) { <li><h3>{{ L.t('aic_' + n + 't') }}</h3><p>{{ L.t('aic_' + n + 'd') }}</p></li> }
  </ul>
  <p class="center"><a [routerLink]="L.link('/resources/aaci-vs-cra-appraiser-designations')">{{ L.t('aic_more') }}</a></p>
</section>
@if (testimonials.length) {
<section class="block">
  <h2>{{ L.t('testi_title') }}</h2>
  <ul class="cards3">
    @for (x of testimonials; track $index) { <li><blockquote>{{ L.fr ? x.fr : x.en }}</blockquote><p><strong>{{ x.name }}</strong>, {{ x.place }}</p></li> }
  </ul>
</section>
}`,
})
export class TrustComponent {
  public L = inject(LanguageService);
  readonly testimonials = TESTIMONIALS;
}
