import { Component, Input, inject } from '@angular/core';
import type { Faq } from '../../data/types';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-faq',
  standalone: true,
  template: `
<section class="block">
  <h2>{{ L.t('faq_title') }}</h2>
  @for (x of items; track x.q) { <details class="faq-item"><summary>{{ x.q }}</summary><p>{{ x.a }}</p></details> }
</section>`,
})
export class FaqComponent {
  public L = inject(LanguageService);
  @Input({ required: true }) items: Faq[] = [];
}
