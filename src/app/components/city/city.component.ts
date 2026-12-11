import { Component, inject, effect, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { LanguageService, Lang } from '../../services/language.service';
import { CityInfo, CITIES, CITY_BY_SLUG } from '../../data/cities';
import { RegionInfo, REGION_BY_SLUG } from '../../data/regions';

/**
 * The appraisal types quoted through the form, declared on every city page so
 * each local market claims the whole service menu rather than one generic
 * "Real Estate Appraisal" label. Keep in step with the purpose and report
 * lists in the quote form (contact.component.ts).
 */
const CITY_SERVICES = [
  'Residential Appraisal',
  'Commercial Appraisal',
  'Land and Vacant Land Appraisal',
  'Machinery and Equipment Appraisal',
  'Mortgage Financing Appraisal',
  'Refinance Appraisal',
  'Purchase Appraisal',
  'New Construction Appraisal',
  'Capital Gains Appraisal',
  'Divorce and Separation Appraisal',
  'Estate Settlement Appraisal',
  'Probate Valuation',
  'Relocation Appraisal',
  'Pre-List and Pre-Sale Valuation',
  'Retrospective Appraisal',
  'Market Rent Appraisal',
  'Desktop Appraisal',
  'Drive-By Appraisal',
  'Replacement Cost Appraisal',
  'Condominium Appraisal',
];

@Component({
  selector: 'app-city',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './city.component.html',
  styleUrl: './city.component.css'
})
export class CityComponent {
  public L = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private titleSvc = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);

  city = signal<CityInfo>(CITIES[0]);

  constructor() {
    this.route.data.subscribe(d => {
      this.city.set(CITY_BY_SLUG[d['slug']] ?? CITIES[0]);
    });
    effect(() => { this.updateSeo(); });
  }

  private l(): Lang { return this.L.lang(); }

  cityName(): string {
    const c = this.city();
    return this.l() === 'es' ? c.nameEs : this.l() === 'fr' ? c.nameFr : c.name;
  }
  provName(): string {
    const c = this.city();
    return this.l() === 'es' ? c.provEs : this.l() === 'fr' ? c.provFr : c.prov;
  }
  blurb(): string {
    const c = this.city();
    return this.l() === 'es' ? c.blurbEs : this.l() === 'fr' ? c.blurbFr : c.blurb;
  }
  market(): string {
    const c = this.city();
    return (this.l() === 'es' ? c.marketEs : this.l() === 'fr' ? c.marketFr : c.market) ?? '';
  }
  marketTitle(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Le marché immobilier à ${c}`;
      case 'es': return `El mercado inmobiliario en ${c}`;
      default: return `The ${c} property market`;
    }
  }

  heading(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Évaluation immobilière à ${c}`;
      case 'es': return `Avalúo inmobiliario en ${c}`;
      default: return `Real Estate Appraisal in ${c}`;
    }
  }
  subhead(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Soumissions gratuites et rapides d’évaluateurs agréés AACI et CRA au service de ${c} et des environs — résidentiel et commercial, sans engagement.`;
      case 'es': return `Cotizaciones gratis y rápidas de tasadores designados AACI y CRA al servicio de ${c} y sus alrededores — residencial y comercial, sin compromiso.`;
      default: return `Fast, free quotes from AACI & CRA-designated appraisers serving ${c} and the surrounding area — residential and commercial, no obligation.`;
    }
  }
  intro(): string {
    const c = this.cityName(); const p = this.provName();
    switch (this.l()) {
      case 'fr': return `Vous cherchez une évaluation immobilière professionnelle à ${c}? Appraisal Canada vous met en relation avec des évaluateurs qualifiés et reconnus pour les propriétés résidentielles et commerciales partout à ${c}, ${p}. Que ce soit pour un financement hypothécaire, un refinancement, un achat, un divorce, un règlement successoral ou des gains en capital, nous vous jumelons avec le bon évaluateur et vous obtenons une soumission gratuite et sans engagement — souvent le jour même.`;
      case 'es': return `¿Buscas un avalúo inmobiliario profesional en ${c}? Appraisal Canada te conecta con tasadores calificados y reconocidos para propiedades residenciales y comerciales en todo ${c}, ${p}. Ya sea para financiamiento hipotecario, refinanciamiento, compra, divorcio, sucesión o ganancias de capital, te asignamos el tasador adecuado y te conseguimos una cotización gratis y sin compromiso — a menudo el mismo día.`;
      default: return `Looking for a professional real estate appraisal in ${c}? Appraisal Canada connects you with qualified, recognized appraisers for residential and commercial property throughout ${c}, ${p}. Whether it’s for mortgage financing, refinancing, a purchase, divorce, estate settlement or capital gains, we match you with the right appraiser and get you a free, no-obligation quote — often the same day.`;
    }
  }
  servicesTitle(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Services d’évaluation à ${c}`;
      case 'es': return `Servicios de avalúo en ${c}`;
      default: return `Appraisal services in ${c}`;
    }
  }
  whyTitle(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Pourquoi choisir Appraisal Canada à ${c}`;
      case 'es': return `Por qué elegir Appraisal Canada en ${c}`;
      default: return `Why choose Appraisal Canada in ${c}`;
    }
  }
  ctaTitle(): string {
    const c = this.cityName();
    switch (this.l()) {
      case 'fr': return `Obtenez votre soumission gratuite à ${c}`;
      case 'es': return `Obtén tu cotización gratis de avalúo en ${c}`;
      default: return `Get your free ${c} appraisal quote`;
    }
  }
  nearbyTitle(): string {
    switch (this.l()) {
      case 'fr': return 'Autres régions desservies';
      case 'es': return 'Otras zonas que atendemos';
      default: return 'Other areas we serve';
    }
  }

  services(): string[] {
    switch (this.l()) {
      case 'fr': return ['Évaluations résidentielles', 'Évaluations commerciales', 'Terrains', 'Machinerie et équipement', 'Financement hypothécaire et refinancement', 'Divorce / séparation des biens', 'Successions et homologation', 'Gains en capital'];
      case 'es': return ['Avalúos residenciales', 'Avalúos comerciales', 'Terrenos', 'Maquinaria y equipo', 'Hipoteca y refinanciamiento', 'Divorcio / matrimonial', 'Sucesiones y homologación', 'Ganancias de capital'];
      default: return ['Residential appraisals', 'Commercial appraisals', 'Land appraisals', 'Machinery & equipment', 'Mortgage & refinance', 'Divorce / matrimonial', 'Estate & probate', 'Capital gains'];
    }
  }
  whyPoints(): string[] {
    switch (this.l()) {
      case 'fr': return ['Évaluateurs désignés AACI et CRA', 'Normes NUPPEC / CUSPAP respectées', 'Service bilingue (anglais et français)', 'Soumission gratuite et sans engagement', 'Réponse rapide, souvent le jour même'];
      case 'es': return ['Tasadores designados AACI y CRA', 'Normas CUSPAP cumplidas', 'Servicio en español, inglés y francés', 'Cotización gratis y sin compromiso', 'Respuesta rápida, a menudo el mismo día'];
      default: return ['AACI & CRA designated appraisers', 'CUSPAP standards followed', 'Bilingual service (English & French)', 'Free, no-obligation quote', 'Fast response, often same day'];
    }
  }
  /**
   * "Other areas we serve". This used to slice the head of CITIES, which is
   * ordered Ottawa, Toronto, Mississauga… — so every one of the 41 city pages
   * offered the same eight Ontario cities. A visitor on the Victoria page was
   * shown no BC market at all, and the internal links of all 41 pages pooled
   * into the same eight URLs while the other 33 were linked only from the home
   * page. Same province first, then the rest, so the list is both sensible to
   * the reader and spread across the site.
   */
  nearby(): CityInfo[] {
    const here = this.city();
    const others = CITIES.filter(c => c.slug !== here.slug);
    // Same region first (the topical cluster the hub page anchors), then same province, then the rest.
    const sameRegion = here.region ? others.filter(c => c.region === here.region) : [];
    const sameProvince = others.filter(c => c.prov === here.prov && !sameRegion.includes(c));
    const elsewhere = others.filter(c => c.prov !== here.prov);
    return [...sameRegion, ...sameProvince, ...elsewhere].slice(0, Math.max(10, sameRegion.length));
  }
  /** The regional hub this town belongs to, for the breadcrumb and the "all towns" link. */
  region(): RegionInfo | undefined {
    const r = this.city().region;
    return r ? REGION_BY_SLUG[r] : undefined;
  }
  regionLabel(): string {
    const r = this.region();
    if (!r) { return ''; }
    return this.l() === 'es' ? r.nameEs : this.l() === 'fr' ? r.nameFr : r.name;
  }
  allTownsLabel(): string {
    const n = this.regionLabel();
    switch (this.l()) {
      case 'fr': return `Toutes les villes desservies — ${n}`;
      case 'es': return `Todas las localidades que atendemos — ${n}`;
      default: return `All towns we serve in ${n}`;
    }
  }
  homeLabel(): string {
    return this.l() === 'es' ? 'Inicio' : this.l() === 'fr' ? 'Accueil' : 'Home';
  }
  nearbyLabel(c: CityInfo): string {
    return this.l() === 'es' ? c.nameEs : this.l() === 'fr' ? c.nameFr : c.name;
  }

  private updateSeo(): void {
    const c = this.cityName();
    const url = `https://appraisalcanada.ca/appraisal/${this.city().slug}/`;
    let title: string; let desc: string;
    switch (this.l()) {
      case 'fr':
        title = `Évaluation immobilière à ${c} | Appraisal Canada`;
        desc = `Évaluation immobilière résidentielle et commerciale à ${c}. Évaluateurs agréés AACI et CRA, soumission gratuite et rapide, service bilingue. Obtenez votre devis dès aujourd’hui.`;
        break;
      case 'es':
        title = `Avalúo inmobiliario en ${c} | Appraisal Canada`;
        desc = `Avalúo inmobiliario residencial y comercial en ${c}. Tasadores designados AACI y CRA, cotización gratis y rápida, servicio bilingüe. Obtén tu cotización hoy.`;
        break;
      default:
        title = `${c} Real Estate Appraisal | Appraisal Canada`;
        desc = `Residential & commercial real estate appraisal in ${c}. AACI & CRA designated appraisers, fast free quote, bilingual service. Get your quote today.`;
    }
    this.titleSvc.setTitle(title);
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: desc });
    this.setCanonical(url);
    this.setJsonLd('ld-city-service', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Real Estate Appraisal in ${this.city().name}`,
      serviceType: CITY_SERVICES,
      description: desc,
      url,
      areaServed: { '@type': 'City', name: this.city().name, containedInPlace: { '@type': 'AdministrativeArea', name: this.city().prov } },
      provider: { '@id': 'https://appraisalcanada.ca/#organization' },
      availableLanguage: ['en', 'fr', 'es'],
      // Naming each appraisal type per city, rather than one generic "Real Estate
      // Appraisal", is what lets a city page rank for "divorce appraisal <city>",
      // "capital gains appraisal <city>" and the rest of the long tail.
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `Appraisal services in ${this.city().name}`,
        itemListElement: CITY_SERVICES.map(s => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: `${s} — ${this.city().name}` },
        })),
      },
    });
    this.setJsonLd('ld-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://appraisalcanada.ca/' },
        ...(this.region()
          ? [{ '@type': 'ListItem', position: 2, name: this.region()!.name, item: `https://appraisalcanada.ca/areas/${this.region()!.slug}/` }]
          : []),
        { '@type': 'ListItem', position: this.region() ? 3 : 2, name: `Appraisal in ${this.city().name}`, item: url },
      ],
    });
    // Only the three questions this page actually renders (see the template) —
    // Google requires FAQ markup to match the visible content of the same URL.
    this.setJsonLd('ld-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [1, 2, 4].map(n => ({
        '@type': 'Question',
        name: this.L.t(`faq_q${n}`),
        acceptedAnswer: { '@type': 'Answer', text: this.L.t(`faq_a${n}`) },
      })),
    });
  }

  private setJsonLd(id: string, data: object): void {
    let s = this.doc.getElementById(id) as HTMLScriptElement | null;
    if (!s) {
      s = this.doc.createElement('script');
      s.id = id;
      s.type = 'application/ld+json';
      this.doc.head.appendChild(s);
    }
    s.textContent = JSON.stringify(data);
  }

  private setCanonical(url: string): void {
    let link = this.doc.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
