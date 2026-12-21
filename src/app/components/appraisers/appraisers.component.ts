import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LanguageService, Lang } from '../../services/language.service';
import { SeoService } from '../../services/seo.service';
import { LeadService } from '../../services/lead.service';

interface AppDto {
  firstName: string; lastName: string; email: string; phone: string;
  company: string; designation: string; licence: string; province: string;
  regions: string; specialties: string; experience: string; website: string; message: string;
}

@Component({
  selector: 'app-appraisers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './appraisers.component.html',
  styleUrl: './appraisers.component.css'
})
export class AppraisersComponent {
  public L = inject(LanguageService);
  private leads = inject(LeadService);

  sending = false;
  dto: AppDto = this.blank();

  readonly designations = ['AACI', 'CRA', 'É.A. (OEAQ, Quebec)', 'Candidate Member', 'P.App / Other'];
  readonly provinces = ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba', 'Saskatchewan', 'Nova Scotia', 'New Brunswick', 'Newfoundland and Labrador', 'Prince Edward Island', 'Territories'];

  constructor() {
    const t = this.c();
    inject(SeoService).page({ title: t.metaTitle, desc: t.metaDesc, crumbs: [{ name: this.L.t('nav_appraisers') }] });
  }

  private blank(): AppDto {
    return { firstName: '', lastName: '', email: '', phone: '', company: '', designation: '', licence: '', province: '', regions: '', specialties: '', experience: '', website: '', message: '' };
  }

  private l(): Lang { return this.L.lang(); }
  c() { return CONTENT[this.l()] ?? CONTENT.en; }

  async submit(event: Event, form: NgForm): Promise<void> {
    event.preventDefault();
    if (this.sending) { return; }
    const Swal = (await import('sweetalert2')).default;
    if (form.invalid) {
      Object.values(form.controls).forEach(c => { c.markAsDirty(); c.markAsTouched(); });
      Swal.fire({
        icon: 'warning',
        title: this.L.t('val_title'),
        text: this.L.t('val_body'),
        confirmButtonText: this.L.t('ok_btn'),
        confirmButtonColor: '#0f3460',
      });
      return;
    }
    this.sending = true;
    const t = this.c();
    const fields: Record<string, string> = {
      Source: 'Appraiser network application — appraisalcanada.ca',
      'First Name': this.dto.firstName,
      'Last Name': this.dto.lastName,
      Email: this.dto.email,
      Phone: this.dto.phone,
      'Company / Firm': this.dto.company,
      'AIC Designation': this.dto.designation,
      'Licence / Registration No.': this.dto.licence,
      Province: this.dto.province,
      'Regions / cities served': this.dto.regions,
      Specialties: this.dto.specialties,
      'Years of experience': this.dto.experience,
      Website: this.dto.website,
      Message: this.dto.message,
    };
    const ok = await this.leads.send({
      subject: 'New Appraiser Application — Appraisal Canada',
      replyTo: this.dto.email, method: 'appraiser_application', city: this.dto.regions, fields,
    });
    this.sending = false;
    if (!ok) {
      Swal.fire({ icon: 'error', title: `<h3 style="color:#E74C3C;">${t.errTitle}</h3>`, html: `<p style="color:#555;">${t.errBody}</p>`, confirmButtonText: t.errBtn, confirmButtonColor: '#E74C3C' });
      return;
    }
    Swal.fire({ icon: 'success', title: `<h3 style="color:#4CAF50;">${t.okTitle}</h3>`, html: `<p style="color:#555;">${t.okBody}</p>`, confirmButtonText: t.okBtn, confirmButtonColor: '#4CAF50', timer: 7000, timerProgressBar: true });
    // resetForm() also clears dirty/touched, so the emptied form does not repaint itself as invalid.
    this.dto = this.blank();
    form.resetForm();
  }
}

interface Content {
  metaTitle: string; metaDesc: string;
  heroTitle: string; heroSub: string; heroCta: string;
  benefitsTitle: string; benefits: string[];
  howTitle: string; steps: { h: string; d: string }[];
  whereTitle: string; whereText: string;
  feeTitle: string; feeText: string;
  formTitle: string; formIntro: string; reqNote: string;
  f_first: string; f_last: string; f_email: string; f_phone: string; f_company: string;
  f_designation: string; f_designation_ph: string; f_licence: string; f_province: string; f_province_ph: string;
  f_regions: string; f_specialties: string; f_experience: string; f_website: string; f_message: string; f_select: string;
  submit: string;
  okTitle: string; okBody: string; okBtn: string; errTitle: string; errBody: string; errBtn: string;
}

const CONTENT: Record<Lang, Content> = {
  en: {
    metaTitle: 'Join Our Appraiser Network | Appraisal Canada',
    metaDesc: 'AIC-designated (AACI/CRA) or licensed appraiser in Canada? Join the Appraisal Canada network and receive appraisal jobs in your area. Free to apply.',
    heroTitle: 'Join Our Appraiser Network',
    heroSub: 'Are you an AIC-designated or licensed appraiser? Focus on your reports — we bring you new clients across Canada.',
    heroCta: 'Apply to join',
    benefitsTitle: 'Why join Appraisal Canada',
    benefits: [
      'New clients and jobs — no marketing needed',
      'Work in your own region and specialty',
      'Keep your independence and your brand',
      'We handle client acquisition and the first contact',
      'No upfront cost and no monthly fees',
    ],
    howTitle: 'How it works',
    steps: [
      { h: '1. Apply', d: 'Submit the form below with your credentials and coverage area.' },
      { h: '2. We verify', d: 'We confirm your AIC designation / licence to keep our network trusted.' },
      { h: '3. Get matched', d: 'When a client needs an appraisal in your area and specialty, we send it to you.' },
    ],
    whereTitle: 'Where we need you',
    whereText: 'We want to serve every province and territory. New members are especially welcome in Quebec, Alberta, Manitoba, Saskatchewan, Atlantic Canada and the North, and in Ontario outside the Greater Toronto Area. In Quebec, members of the Ordre des évaluateurs agréés du Québec (É.A.) can tell us they are interested; we confirm the terms in writing before any work.',
    feeTitle: 'Simple, fair terms',
    feeText: 'A 10% referral fee applies per completed job, with no upfront cost and no monthly fees. You only pay when you get paid, and you disclose the referral fee to the client in writing, as your professional standards require. We only charge it where the law and your professional rules allow it. For members of the Ordre des évaluateurs agréés du Québec (OEAQ), we agree the terms in writing, in line with their code of ethics, before any work.',
    formTitle: 'Apply to the network',
    formIntro: 'Open to licensed and AIC-designated (AACI / CRA / Candidate) appraisers in Canada.',
    reqNote: 'Fields marked * are required. We verify credentials before assigning any work.',
    f_first: 'First Name', f_last: 'Last Name', f_email: 'Email', f_phone: 'Phone', f_company: 'Company / Firm',
    f_designation: 'Designation / licence', f_designation_ph: 'Select your designation', f_licence: 'Licence / Registration No.',
    f_province: 'Province', f_province_ph: 'Select your province', f_regions: 'Regions / cities you cover',
    f_specialties: 'Specialties (residential, commercial, equipment…)', f_experience: 'Years of experience',
    f_website: 'Website (optional)', f_message: 'Anything else (optional)', f_select: 'Select',
    submit: 'Submit application',
    okTitle: 'Application received!', okBody: 'Thank you. We will review your credentials and get back to you shortly.', okBtn: 'Okay',
    errTitle: 'Error sending application', errBody: 'There was a problem. Please try again or email info@appraisalcanada.ca.', errBtn: 'Retry',
  },
  fr: {
    metaTitle: 'Rejoignez notre réseau d’évaluateurs | Appraisal Canada',
    metaDesc: 'Évaluateur désigné par l’ICE (AACI ou CRA) au Canada? Rejoignez le réseau Appraisal Canada et recevez des mandats dans votre région. Inscription gratuite.',
    heroTitle: 'Rejoignez notre réseau d’évaluateurs',
    heroSub: 'Vous êtes évaluateur désigné par l’ICE? Concentrez-vous sur vos rapports — nous vous amenons de nouveaux clients partout au Canada.',
    heroCta: 'Poser ma candidature',
    benefitsTitle: 'Pourquoi vous joindre à Appraisal Canada',
    benefits: [
      'De nouveaux clients et mandats — sans marketing',
      'Travaillez dans votre région et votre spécialité',
      'Gardez votre indépendance et votre marque',
      'Nous gérons l’acquisition de clients et le premier contact',
      'Aucun coût initial ni frais mensuels',
    ],
    howTitle: 'Comment ça fonctionne',
    steps: [
      { h: '1. Postulez', d: 'Remplissez le formulaire ci-dessous avec vos qualifications et votre zone.' },
      { h: '2. Vérification', d: 'Nous confirmons votre désignation de l’ICE ou votre permis pour garder un réseau de confiance.' },
      { h: '3. Jumelage', d: 'Quand un client a besoin d’une évaluation dans votre région et spécialité, nous vous l’envoyons.' },
    ],
    whereTitle: 'Où nous avons besoin de vous',
    whereText: 'Nous voulons servir chaque province et territoire. Les nouveaux membres sont particulièrement bienvenus au Québec, en Alberta, au Manitoba, en Saskatchewan, au Canada atlantique et dans le Nord, ainsi qu’en Ontario hors du Grand Toronto. Au Québec, les membres de l’OEAQ (É.A.) peuvent nous signaler leur intérêt; nous confirmons les conditions par écrit avant tout mandat.',
    feeTitle: 'Des conditions simples et justes',
    feeText: 'Des frais de référence de 10 % s’appliquent par mandat réalisé — aucun coût initial ni frais mensuels. Vous payez uniquement quand vous êtes payé, et vous divulguez ces frais au client par écrit, comme l’exigent vos normes professionnelles. Nous ne les facturons que si la loi et vos règles professionnelles le permettent. Pour les membres de l’Ordre des évaluateurs agréés du Québec (OEAQ), nous convenons des conditions par écrit, conformément à leur code de déontologie, avant tout mandat.',
    formTitle: 'Postuler au réseau',
    formIntro: 'Ouvert aux évaluateurs désignés par l’ICE (AACI, CRA ou stagiaire) et aux évaluateurs titulaires d’un permis au Canada.',
    reqNote: 'Les champs marqués * sont obligatoires. Nous vérifions les qualifications avant d’attribuer un mandat.',
    f_first: 'Prénom', f_last: 'Nom', f_email: 'Courriel', f_phone: 'Téléphone', f_company: 'Entreprise / Firme',
    f_designation: 'Désignation / permis', f_designation_ph: 'Choisissez votre désignation', f_licence: 'N° de permis / d’inscription',
    f_province: 'Province', f_province_ph: 'Choisissez votre province', f_regions: 'Régions / villes couvertes',
    f_specialties: 'Spécialités (résidentiel, commercial, équipement…)', f_experience: 'Années d’expérience',
    f_website: 'Site web (facultatif)', f_message: 'Autre information (facultatif)', f_select: 'Choisir',
    submit: 'Envoyer ma candidature',
    okTitle: 'Candidature reçue!', okBody: 'Merci. Nous examinerons vos qualifications et vous reviendrons sous peu.', okBtn: 'D’accord',
    errTitle: 'Erreur d’envoi', errBody: 'Un problème est survenu. Réessayez ou écrivez à info@appraisalcanada.ca.', errBtn: 'Réessayer',
  },
};
