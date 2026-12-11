import { Component, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { LanguageService } from '../../services/language.service';
import { JsonLdService } from '../../services/jsonld.service';
import { CityInfo } from '../../data/cities';
import { RegionInfo, REGIONS, REGION_BY_SLUG, citiesInRegion } from '../../data/regions';

/**
 * Regional hub (/areas/<slug>/): a unique overview of the market plus a card for
 * every town page in the region. Hubs rank for the regional query itself
 * ("appraiser Simcoe County", "Ottawa Valley appraisal") and pass internal
 * links down to the smaller towns, which are otherwise reachable only from
 * the home page and their neighbours.
 */
@Component({
  selector: 'app-region',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './region.component.html',
  styleUrls: ['../city/city.component.css', './region.component.css'],
})
export class RegionComponent {
  public L = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private titleSvc = inject(Title);
  private meta = inject(Meta);
  private jsonLd = inject(JsonLdService);

  region = signal<RegionInfo>(REGIONS[0]);
  towns = signal<CityInfo[]>([]);

  constructor() {
    this.route.data.subscribe(d => {
      const r = REGION_BY_SLUG[d['slug']] ?? REGIONS[0];
      this.region.set(r);
      this.towns.set(citiesInRegion(r.slug));
    });
    effect(() => { this.updateSeo(); });
  }

  private pick(en: string, fr: string, es: string): string {
    const l = this.L.lang();
    return l === 'es' ? es : l === 'fr' ? fr : en;
  }

  title(): string { const r = this.region(); return this.pick(r.title, r.titleFr, r.titleEs); }
  regionName(r: RegionInfo = this.region()): string { return this.pick(r.name, r.nameFr, r.nameEs); }
  intro(): string { const r = this.region(); return this.pick(r.intro, r.introFr, r.introEs); }
  townName(c: CityInfo): string { return this.pick(c.name, c.nameFr, c.nameEs); }
  townBlurb(c: CityInfo): string { return this.pick(c.blurb, c.blurbFr, c.blurbEs); }

  /** "in Simcoe County" / "dans le comté de Simcoe" / "en el condado de Simcoe", taken from the title so each language keeps its own grammar. */
  where(): string {
    return this.title().replace(/^(Real Estate Appraisal|Évaluation immobilière|Avalúo inmobiliario) /, '');
  }

  subhead(): string {
    const w = this.where();
    return this.pick(
      `Fast, free quotes from AACI & CRA-designated appraisers ${w} — residential, commercial, land and rural property, no obligation.`,
      `Soumissions gratuites et rapides d’évaluateurs agréés AACI et CRA ${w} — résidentiel, commercial, terrains et propriétés rurales, sans engagement.`,
      `Cotizaciones gratis y rápidas de tasadores designados AACI y CRA ${w} — residencial, comercial, terrenos y propiedades rurales, sin compromiso.`,
    );
  }
  overviewTitle(): string {
    const n = this.regionName();
    return this.pick(`The ${n} property market`, `Le marché immobilier — ${n}`, `El mercado inmobiliario — ${n}`);
  }
  townsTitle(): string {
    const w = this.where();
    return this.pick(`Towns and cities we cover ${w}`, `Villes et municipalités desservies ${w}`, `Ciudades y pueblos que atendemos ${w}`);
  }
  townLinkLabel(c: CityInfo): string {
    const n = this.townName(c);
    return this.pick(`${n} appraisals`, `Évaluations à ${n}`, `Avalúos en ${n}`);
  }
  notListed(): string {
    return this.pick(
      'Not listed? We cover the surrounding townships and rural areas too — put your town on the quote form.',
      'Votre municipalité n’est pas listée? Nous couvrons aussi les cantons et secteurs ruraux voisins — indiquez-la dans le formulaire.',
      '¿No aparece tu localidad? También cubrimos los municipios y zonas rurales cercanas — indícala en el formulario.',
    );
  }
  ctaTitle(): string {
    const w = this.where();
    return this.pick(`Get your free appraisal quote ${w}`, `Obtenez votre soumission gratuite ${w}`, `Obtén tu cotización gratis ${w}`);
  }
  otherRegionsTitle(): string { return this.pick('Other regions we serve', 'Autres régions desservies', 'Otras regiones que atendemos'); }
  otherRegions(): RegionInfo[] { return REGIONS.filter(r => r.slug !== this.region().slug); }
  homeLabel(): string { return this.pick('Home', 'Accueil', 'Inicio'); }

  private updateSeo(): void {
    const r = this.region();
    const towns = this.towns();
    const url = `https://appraisalcanada.ca/areas/${r.slug}/`;
    const list = towns.slice(0, 6).map(c => this.townName(c)).join(', ');
    const title = `${this.title()} | Appraisal Canada`;
    const desc = this.pick(
      `Real estate appraisers across ${r.name}: ${list} and more. AACI & CRA designated, residential, commercial and land. Free, fast quote.`,
      `Évaluateurs immobiliers — ${r.nameFr} : ${list} et plus. Agréés AACI et CRA, résidentiel, commercial et terrains. Soumission gratuite et rapide.`,
      `Tasadores inmobiliarios en ${r.nameEs}: ${list} y más. Designados AACI y CRA, residencial, comercial y terrenos. Cotización gratis y rápida.`,
    );
    this.titleSvc.setTitle(title);
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: desc });

    this.jsonLd.set('ld-city-service', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: r.title,
      serviceType: 'Real Estate Appraisal',
      description: desc,
      url,
      provider: { '@id': 'https://appraisalcanada.ca/#organization' },
      availableLanguage: ['en', 'fr', 'es'],
      areaServed: towns.map(c => ({
        '@type': 'City',
        name: c.name,
        url: `https://appraisalcanada.ca/appraisal/${c.slug}/`,
        containedInPlace: { '@type': 'AdministrativeArea', name: c.prov },
      })),
    });
    this.jsonLd.set('ld-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://appraisalcanada.ca/' },
        { '@type': 'ListItem', position: 2, name: r.name, item: url },
      ],
    });
    // A hub renders no FAQ, so drop one left behind by a city page visited earlier in the SPA session.
    this.jsonLd.remove('ld-faq');
  }
}
