import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { ORG, SeoService } from '../../services/seo.service';
import type { Faq } from '../../data/types';
import { FaqComponent } from '../shared/faq.component';
import { PageHeroComponent } from '../shared/page-hero.component';
import { QuoteFormComponent } from '../shared/quote-form.component';
import { TrustComponent } from '../shared/trust.component';

interface Copy { title: string; sub: string; desc: string; sections: { h: string; p: string[] }[]; faq: Faq[]; }

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, PageHeroComponent, QuoteFormComponent, TrustComponent, FaqComponent],
  template: `
<app-page-hero [title]="c.title" [sub]="c.sub" [crumbs]="[{ name: L.t('nav_about') }]" />
<div class="body">
  <article class="card prose">
    @for (s of c.sections; track s.h) { <h2>{{ s.h }}</h2> @for (p of s.p; track p) { <p>{{ p }}</p> } }
    <p><a [routerLink]="L.link('/appraisers')">{{ L.t('nav_appraisers') }}</a> · <a [routerLink]="L.link('/privacy')">{{ L.t('privacy_link') }}</a> · <a href="mailto:info@appraisalcanada.ca">info&#64;appraisalcanada.ca</a></p>
  </article>
  <app-trust />
  <app-faq [items]="c.faq" />
  <app-quote-form />
</div>`,
})
export class AboutComponent {
  public L = inject(LanguageService);
  readonly c = COPY[this.L.lang()];

  constructor() {
    inject(SeoService).page({
      title: `${this.c.title} | Appraisal Canada`, desc: this.c.desc, faq: this.c.faq,
      crumbs: [{ name: this.L.t('nav_about') }], graph: [{ '@type': 'AboutPage', name: this.c.title, about: ORG }],
    });
  }
}

const COPY: { en: Copy; fr: Copy } = {
  en: {
    title: 'About Our Matching Service',
    sub: 'We connect people who need a property appraised with independent appraisers who hold an AIC designation.',
    desc: 'How Appraisal Canada works: we match you with independent AACI and CRA designated appraisers. We do not appraise property ourselves. Here is who does what.',
    sections: [
      { h: 'What we do', p: [
        'Appraisal Canada is a matching service. You tell us what the property is, where it is and why you need a value. We look for an independent appraiser whose designation and market fit the job, and you receive a quote.',
        'The right appraiser depends on more than distance. A condo refinance, a farm in an estate and a retail plaza call for different designations, experience and types of report. Sorting that out before anyone books an inspection is the point of the service.'] },
      { h: 'What we do not do', p: [
        'We do not inspect property, write appraisal reports or give opinions of value. The appraiser who signs the report does that, under the Canadian Uniform Standards of Professional Appraisal Practice (CUSPAP), and answers for it professionally.',
        'We do not influence the value. An appraiser who accepted a target number would be breaking the standards that make the report useful in the first place.'] },
      { h: 'Who the appraisers are', p: [
        'They are independent professionals designated by the Appraisal Institute of Canada (AIC): AACI for all types of property, CRA for residential property. They are not our employees. You can ask for the name and designation of your appraiser before you accept a quote, and check it with the Institute.'] },
      { h: 'How we are paid', p: [
        'Asking for a quote is free and does not commit you to anything. When an appraiser from the network completes a job we referred, the appraiser pays us a referral fee. We only charge it where the law and the appraiser’s professional rules allow it. Because of this fee, we do not accept applications from members of the Ordre des évaluateurs agréés du Québec (OEAQ), whose code of ethics does not allow it. The terms are published on our page for appraisers.'] },
    ],
    faq: [
      { q: 'Is Appraisal Canada an appraisal firm?', a: 'No. We are a matching service. The appraisal is done, signed and backed by an independent appraiser designated by the Appraisal Institute of Canada.' },
      { q: 'Can I verify the appraiser’s designation?', a: 'Yes. Ask us for the appraiser’s name and designation, then look them up in the directory on the website of the Appraisal Institute of Canada, aicanada.ca.' },
      { q: 'Will you tell me what my property is worth?', a: 'No. Only the appraiser gives an opinion of value, after studying the property and the market. We can tell you which kind of appraisal fits your situation.' },
    ],
  },
  fr: {
    title: 'À propos de notre service',
    sub: 'Nous mettons les personnes qui ont besoin d’une évaluation immobilière en relation avec des évaluateurs indépendants désignés par l’ICE.',
    desc: 'Le fonctionnement d’Appraisal Canada : nous vous mettons en relation avec des évaluateurs indépendants désignés AACI et CRA. Nous n’évaluons pas nous-mêmes.',
    sections: [
      { h: 'Ce que nous faisons', p: [
        'Appraisal Canada est un service de mise en relation. Vous nous dites de quelle propriété il s’agit, où elle se trouve et pourquoi vous avez besoin d’une valeur. Nous cherchons un évaluateur indépendant dont la désignation et le marché conviennent au mandat, et vous recevez une soumission.',
        'Le bon évaluateur n’est pas seulement le plus proche. Le refinancement d’un condo, une ferme dans une succession et un centre commercial demandent des désignations, une expérience et des rapports différents. Démêler tout cela avant de fixer une inspection, c’est la raison d’être du service.'] },
      { h: 'Ce que nous ne faisons pas', p: [
        'Nous n’inspectons pas de propriétés, ne rédigeons pas de rapports et ne donnons pas d’opinion de valeur. C’est le rôle de l’évaluateur qui signe le rapport, selon les Normes uniformes de pratique professionnelle en matière d’évaluation au Canada (NUPPEC), et il en répond professionnellement.',
        'Nous n’influençons pas la valeur. Un évaluateur qui accepterait un chiffre cible enfreindrait les normes qui rendent justement le rapport utile.'] },
      { h: 'Qui sont les évaluateurs', p: [
        'Ce sont des professionnels indépendants désignés par l’Institut canadien des évaluateurs (ICE) : AACI pour tous les types de biens, CRA pour les propriétés résidentielles. Ils ne sont pas nos employés. Vous pouvez demander le nom et la désignation de votre évaluateur avant d’accepter une soumission, puis les vérifier auprès de l’Institut.'] },
      { h: 'Comment nous sommes rémunérés', p: [
        'La demande de soumission est gratuite et ne vous engage à rien. Lorsqu’un évaluateur du réseau réalise un mandat que nous lui avons confié, c’est lui qui nous verse des frais de référence. Nous ne les facturons que si la loi et les règles professionnelles de l’évaluateur le permettent. En raison de ces frais, nous n’acceptons pas les candidatures des membres de l’Ordre des évaluateurs agréés du Québec (OEAQ), dont le code de déontologie ne les permet pas. Les conditions sont publiées sur notre page destinée aux évaluateurs.'] },
    ],
    faq: [
      { q: 'Appraisal Canada est-elle une firme d’évaluation?', a: 'Non. Nous sommes un service de mise en relation. L’évaluation est réalisée et signée par un évaluateur indépendant désigné par l’Institut canadien des évaluateurs, qui en assume la responsabilité.' },
      { q: 'Puis-je vérifier la désignation de l’évaluateur?', a: 'Oui. Demandez-nous son nom et sa désignation, puis consultez le répertoire sur le site de l’Institut canadien des évaluateurs, aicanada.ca.' },
      { q: 'Pouvez-vous me dire combien vaut ma propriété?', a: 'Non. Seul l’évaluateur donne une opinion de valeur, après avoir étudié la propriété et le marché. Nous pouvons vous dire quel type d’évaluation convient à votre situation.' },
    ],
  },
};
