import { Component, inject } from '@angular/core';
import { LanguageService } from '../../services/language.service';

/** Shown at the top of the Quebec pages, which are information only while we take no requests there. */
@Component({
  selector: 'app-quebec-notice',
  standalone: true,
  template: `
<section class="card prose" role="note">
  <h2>{{ L.t('qc_notice_title') }}</h2>
  <p>{{ text[0] }}<a href="https://oeaq.qc.ca/" target="_blank" rel="noopener">oeaq.qc.ca</a>{{ text[1] }}</p>
</section>`,
})
export class QuebecNoticeComponent {
  public L = inject(LanguageService);
  /** The dictionary sentence, split around the order's web address so it can be a link. */
  readonly text = this.L.t('qc_notice_text').split('oeaq.qc.ca');
}
