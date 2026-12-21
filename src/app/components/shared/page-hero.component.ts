import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';

/** Navy page header: visible breadcrumb, H1, one line of context and the two calls to action. */
@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [RouterLink],
  template: `
<section class="hero">
  <div class="hero-inner">
    @if (crumbs.length) {
    <nav class="crumbs" [attr.aria-label]="L.fr ? 'Fil d’Ariane' : 'Breadcrumb'">
      <a [routerLink]="L.link('/')">{{ L.t('nav_home') }}</a>
      @for (c of crumbs; track c.name) {
      <span aria-hidden="true">›</span>
      @if (c.path) { <a [routerLink]="L.link(c.path)">{{ c.name }}</a> } @else { <span>{{ c.name }}</span> }
      }
    </nav>
    }
    <h1>{{ title }}</h1>
    @if (sub) { <p class="hero-sub">{{ sub }}</p> }
    @if (cta) {
    <div class="actions">
      <a [routerLink]="[]" fragment="quote" class="c-btn c-btn-gold">{{ L.t('hero_cta') }}</a>
      <a [href]="L.whatsappUrl()" target="_blank" rel="noopener" class="c-btn c-btn-wa"><i class="fab fa-whatsapp" aria-hidden="true"></i> {{ L.t('wa_btn') }}</a>
    </div>
    }
  </div>
</section>`,
})
export class PageHeroComponent {
  public L = inject(LanguageService);
  @Input({ required: true }) title = '';
  @Input() sub = '';
  @Input() cta = true;
  @Input() crumbs: { name: string; path?: string }[] = [];
}
