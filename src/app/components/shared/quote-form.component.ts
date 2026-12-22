import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { LEAD_CC, LEAD_EMAIL, LeadService } from '../../services/lead.service';
import { PROPERTY_TYPES, PURPOSES, optionLabel } from '../../data/quote-options';

/**
 * Short quote form for home, city and service pages, pre-filled from the page.
 * A native form on purpose: no FormsModule in every page's bundle, and because it
 * carries a real action it still delivers the lead if Angular has not started yet.
 * Defaults are attributes, not properties: starting up must not undo what was typed.
 */
@Component({
  selector: 'app-quote-form',
  standalone: true,
  imports: [RouterLink],
  template: `
<section class="qf" id="quote">
  <h2>{{ heading || L.t('qf_title') }}</h2>
  @if (state() !== 'sent') {
  <p class="qf-sub">{{ L.t('qf_sub') }}</p>
  <form [attr.action]="action" method="POST" (submit)="submit($event)">
    <input type="hidden" name="_subject" value="New Appraisal Request — Appraisal Canada">
    <input type="hidden" name="_template" value="table">
    <input type="hidden" name="_captcha" value="false">
    <input type="hidden" name="_cc" [value]="cc">
    <input type="hidden" name="_next" value="https://appraisalcanada.ca/thank-you.html">
    <input type="hidden" name="Client language" [value]="L.fr ? 'French' : 'English'">
    <div class="qf-grid">
      <label>{{ L.t('ct_propertyType') }} *
        <select name="Property Type" required>
          <option value="">{{ L.t('ct_select') }}</option>
          @for (o of propertyTypes; track o) { <option [value]="o" [attr.selected]="o === propertyType ? '' : null">{{ label(o) }}</option> }
        </select>
      </label>
      <label>{{ L.t('ct_purposeType') }} *
        <select name="Purpose" required>
          <option value="">{{ L.t('ct_select') }}</option>
          @for (o of purposes; track o) { <option [value]="o" [attr.selected]="o === purpose ? '' : null">{{ label(o) }}</option> }
        </select>
      </label>
      <div>
        <label>{{ L.t('ct_city') }} *
          <input type="text" name="City / Town" required autocomplete="address-level2" [attr.value]="city || null" aria-describedby="qf-city-note">
        </label>
        <small class="qf-hint" id="qf-city-note">{{ L.t('qc_city_note') }}</small>
      </div>
      <label>{{ L.t('qf_name') }} *
        <input type="text" name="Name" required autocomplete="name">
      </label>
      <label>{{ L.t('ct_email') }} *
        <input type="email" name="Email" required autocomplete="email">
      </label>
      <label>{{ L.t('ct_phone') }} *
        <input type="tel" name="Phone" required autocomplete="tel">
      </label>
      <label class="qf-wide">{{ L.t('qf_details') }}
        <textarea name="Details" rows="2"></textarea>
      </label>
    </div>
    @if (state() === 'failed') {
    <p class="qf-error" role="alert">{{ L.t('err_body') }} {{ L.t('err_help') }}
      <a href="tel:+19053676998">+1 (905) 367-6998</a> · <a [href]="L.whatsappUrl()" target="_blank" rel="noopener">WhatsApp</a> · <a [href]="'mailto:' + email">{{ email }}</a>
    </p>
    }
    <button type="submit" class="c-btn c-btn-gold" [disabled]="state() === 'sending'">{{ L.t(state() === 'sending' ? 'qf_sending' : 'qf_send') }}</button>
    <p class="qf-note">{{ L.t('qf_privacy') }} <a [routerLink]="L.link('/contact')">{{ L.t('qf_full') }}</a></p>
  </form>
  } @else {
  <p class="qf-ok" role="status"><strong>{{ L.t('ok_title') }}</strong><br>{{ L.t('ok_body') }}</p>
  }
</section>`,
})
export class QuoteFormComponent implements OnInit {
  @Input() heading = '';
  @Input() city = '';
  @Input() purpose = '';
  @Input() propertyType = '';

  public L = inject(LanguageService);
  private leads = inject(LeadService);
  readonly email = LEAD_EMAIL;
  readonly cc = LEAD_CC;
  readonly action = `https://formsubmit.co/${LEAD_EMAIL}`;
  readonly propertyTypes = PROPERTY_TYPES;
  purposes = PURPOSES;
  state = signal<'idle' | 'sending' | 'failed' | 'sent'>('idle');

  ngOnInit(): void {
    if (this.purpose && !PURPOSES.includes(this.purpose)) { throw new Error(`Unknown purpose ${this.purpose}`); }
    if (this.propertyType && !PROPERTY_TYPES.includes(this.propertyType)) { throw new Error(`Unknown property type ${this.propertyType}`); }
  }

  label(o: string): string { return optionLabel(o, this.L.fr); }

  async submit(ev: Event): Promise<void> {
    ev.preventDefault();
    if (this.state() === 'sending') { return; }
    const data = new FormData(ev.target as HTMLFormElement);
    const fields: { [k: string]: string } = { Source: 'Short quote form — appraisalcanada.ca' };
    data.forEach((v, k) => { if (!k.startsWith('_') && k !== 'Client language') { fields[k] = String(v); } });
    this.state.set('sending');
    const ok = await this.leads.send({
      subject: 'New Appraisal Request — Appraisal Canada',
      replyTo: fields['Email'], method: 'short_quote_form', city: fields['City / Town'], fields,
    });
    this.state.set(ok ? 'sent' : 'failed');
  }
}
