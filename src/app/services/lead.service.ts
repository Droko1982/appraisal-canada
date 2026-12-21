import { Injectable, inject } from '@angular/core';
import { LanguageService } from './language.service';

/**
 * Where leads are delivered. FormSubmit.co needs only this address — no account, no API keys.
 */
export const LEAD_EMAIL = 'info@appraisalcanada.ca';
export const LEAD_CC = 'morisee@hotmail.com';
const ENDPOINT = `https://formsubmit.co/ajax/${LEAD_EMAIL}`;

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}

/** One delivery path for every form on the site (quote, short quote, appraiser application). */
@Injectable({ providedIn: 'root' })
export class LeadService {
  private L = inject(LanguageService);

  /** Resolves to true only when FormSubmit says it accepted the message. */
  async send(o: { subject: string; replyTo: string; method: string; city?: string; fields: { [label: string]: string } }): Promise<boolean> {
    const payload: { [k: string]: string } = {
      _subject: o.subject,
      _template: 'table',
      _captcha: 'false',
      _cc: LEAD_CC,
      ...o.fields,
      'Client language': this.L.fr ? 'French' : 'English',
      Page: location.pathname,
    };
    // Reply must reach the client, not FormSubmit; an empty Reply-To would be worse than none.
    if (o.replyTo.trim()) { payload['_replyto'] = o.replyTo.trim(); }
    // Only list the questions this client was actually asked. "_" keys are FormSubmit directives.
    for (const k of Object.keys(payload)) {
      if (!k.startsWith('_') && !String(payload[k] ?? '').trim()) { delete payload[k]; }
    }
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await r.json();
      // FormSubmit answers 200 even when it refuses a submission, so the status alone proves nothing.
      if (String(body?.success) !== 'true') {
        console.error('FormSubmit rejected the submission', body);
        return false;
      }
    } catch (err) {
      console.error('FormSubmit request failed', err);
      return false;
    }
    window.gtag?.('event', 'generate_lead', { method: o.method, language: this.L.lang(), city: o.city?.trim() || '(not set)' });
    return true;
  }
}
