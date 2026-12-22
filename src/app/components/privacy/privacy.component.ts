import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LanguageService, Lang } from '../../services/language.service';
import { SeoService } from '../../services/seo.service';
import { MAILING_ADDRESS } from '../../data/business';

interface Section { h: string; p: string[]; }

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './privacy.component.html',
  styleUrl: './privacy.component.css'
})
export class PrivacyComponent {
  public L = inject(LanguageService);

  constructor() {
    const fr = this.L.fr;
    inject(SeoService).page({
      title: `${this.title()} | Appraisal Canada`,
      desc: fr ? 'Quels renseignements Appraisal Canada recueille, à quoi ils servent, avec qui ils sont partagés et comment exercer vos droits (LPRPDE).'
        : 'What information Appraisal Canada collects, how it is used, who it is shared with and how to exercise your rights under PIPEDA.',
      crumbs: [{ name: this.title() }],
    });
  }

  private l(): Lang { return this.L.lang(); }

  title(): string {
    switch (this.l()) {
      case 'fr': return 'Politique de confidentialité';
      default: return 'Privacy Policy';
    }
  }
  updated(): string {
    switch (this.l()) {
      case 'fr': return 'Dernière mise à jour : 22 décembre 2026';
      default: return 'Last updated: December 22, 2026';
    }
  }
  intro(): string {
    switch (this.l()) {
      case 'fr': return 'Appraisal Canada respecte votre vie privée. Cette politique explique quels renseignements nous recueillons, comment nous les utilisons et vos droits, conformément à la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE / PIPEDA) du Canada.';
      default: return 'Appraisal Canada respects your privacy. This policy explains what information we collect, how we use it, and your rights, in accordance with Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA).';
    }
  }

  sections(): Section[] {
    switch (this.l()) {
      case 'fr': return [
        { h: 'Renseignements que nous recueillons', p: [
          'Renseignements que vous fournissez : lorsque vous remplissez notre formulaire, nous recueillons votre nom, courriel, numéro de téléphone, adresse de la propriété et les détails de votre demande d’évaluation.',
          'Candidatures d’évaluateurs : lorsqu’un évaluateur pose sa candidature au réseau, nous recueillons son nom, ses coordonnées, sa firme, sa désignation, son numéro de permis, sa zone desservie et son expérience.',
          'Coordonnées d’affaires que les firmes d’évaluation publient elles-mêmes, par exemple sur leur site web ou dans un répertoire professionnel.',
          'Renseignements recueillis automatiquement : nous utilisons Google Analytics pour comprendre l’utilisation du site (pages visitées, appareil, données approximatives de localisation, cookies).'] },
        { h: 'Comment nous les utilisons', p: [
          'Pour répondre à votre demande de soumission et vous mettre en relation avec un évaluateur approprié.',
          'Pour vérifier la désignation et le permis des évaluateurs qui posent leur candidature.',
          'Pour inviter des firmes d’évaluation à se joindre au réseau, à partir des coordonnées d’affaires qu’elles publient.',
          'Pour communiquer avec vous et améliorer notre site et nos services.'] },
        { h: 'Partage de vos renseignements', p: [
          'Pour fournir le service, nous transmettons les détails de votre demande à la firme d’évaluation ou à l’évaluateur sélectionné pour vous servir.',
          'Nous faisons appel à des fournisseurs de confiance : livraison des formulaires (FormSubmit), statistiques (Google Analytics) et messagerie (WhatsApp).',
          'Nous NE vendons PAS vos renseignements personnels.'] },
        { h: 'Cookies et analytique', p: [
          'Nous utilisons des cookies de Google Analytics pour mesurer l’utilisation du site. Vous pouvez désactiver les cookies dans votre navigateur.'] },
        { h: 'Conservation des données', p: [
          'Nous conservons vos renseignements uniquement le temps nécessaire pour traiter votre demande et nous conformer à la loi.'] },
        { h: 'Vos droits', p: [
          'Vous pouvez demander l’accès, la correction ou la suppression de vos renseignements personnels en nous écrivant à info@appraisalcanada.ca.',
          'Vous pouvez cesser de recevoir nos courriels en tout temps en répondant « DÉSABONNEMENT » ou en écrivant à info@appraisalcanada.ca. Nous donnons suite à votre demande dans un délai de 10 jours ouvrables.'] },
        { h: 'Sécurité', p: [
          'Nous prenons des mesures raisonnables pour protéger vos renseignements. Aucune transmission sur Internet n’est totalement sécurisée.'] },
        { h: 'Nous joindre', p: [
          'Pour toute question sur cette politique : info@appraisalcanada.ca.', ...this.postal()] },
        { h: 'Modifications', p: [
          'Nous pouvons mettre à jour cette politique. La date « dernière mise à jour » indiquera tout changement.'] },
      ];
      default: return [
        { h: 'Information we collect', p: [
          'Information you provide: when you complete our form, we collect your name, email, phone number, property address and the details of your appraisal request.',
          'Appraiser applications: when an appraiser applies to join the network, we collect their name, contact details, firm, designation, licence number, coverage area and experience.',
          'Business contact details that appraisal firms publish themselves, for example on their website or in a professional directory.',
          'Information collected automatically: we use Google Analytics to understand site usage (pages visited, device, approximate location, cookies).'] },
        { h: 'How we use it', p: [
          'To respond to your quote request and connect you with an appropriate appraiser.',
          'To check the designation and licence of appraisers who apply to the network.',
          'To invite appraisal firms to join the network, using the business contact details they publish.',
          'To communicate with you and improve our site and services.'] },
        { h: 'How we share it', p: [
          'To provide the service, we share your request details with the appraisal firm or appraiser selected to serve you.',
          'We use trusted providers: form delivery (FormSubmit), analytics (Google Analytics) and messaging (WhatsApp).',
          'We do NOT sell your personal information.'] },
        { h: 'Cookies & analytics', p: [
          'We use Google Analytics cookies to measure site usage. You can disable cookies in your browser settings.'] },
        { h: 'Data retention', p: [
          'We keep your information only as long as needed to handle your request and comply with the law.'] },
        { h: 'Your rights', p: [
          'You may request access to, correction of, or deletion of your personal information by emailing info@appraisalcanada.ca.',
          'You can stop our emails at any time by replying "UNSUBSCRIBE" or writing to info@appraisalcanada.ca. We act on your request within 10 business days.'] },
        { h: 'Security', p: [
          'We take reasonable measures to protect your information. No transmission over the internet is fully secure.'] },
        { h: 'Contact us', p: [
          'For any questions about this policy: info@appraisalcanada.ca.', ...this.postal()] },
        { h: 'Changes', p: [
          'We may update this policy. The "last updated" date will reflect any changes.'] },
      ];
    }
  }

  /** The mailing address line, only once one is set in data/business.ts. */
  private postal(): string[] {
    const a = MAILING_ADDRESS.trim();
    if (!a) { return []; }
    return [`${this.L.t('mailing_address')}${this.L.fr ? ' : ' : ': '}${a}`];
  }

  backHome(): string {
    switch (this.l()) {
      case 'fr': return '← Retour à l’accueil';
      default: return '← Back to home';
    }
  }
}
