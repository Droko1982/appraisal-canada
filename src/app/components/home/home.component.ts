import { Component, inject, effect } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { LanguageService } from '../../services/language.service';
import { SeoService } from '../../services/seo.service';
import { JsonLdService, faqPage } from '../../services/jsonld.service';
import { CITIES, CityInfo } from '../../data/cities';
import { REGIONS, RegionInfo, citiesInRegion } from '../../data/regions';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  public L = inject(LanguageService);
  private seo = inject(SeoService);
  private jsonLd = inject(JsonLdService);
  /** Towns grouped under their regional hub, then the remaining cities nationwide. */
  readonly regionGroups: { region: RegionInfo; cities: CityInfo[] }[] =
    REGIONS.map(region => ({ region, cities: citiesInRegion(region.slug) }));
  readonly otherCities: CityInfo[] = CITIES.filter(c => !c.region);

  name(x: { name: string; nameFr: string; nameEs: string }): string {
    const l = this.L.lang();
    return l === 'es' ? x.nameEs : l === 'fr' ? x.nameFr : x.name;
  }
  acrossCanada(): string {
    const l = this.L.lang();
    return l === 'es' ? 'En todo Canadá' : l === 'fr' ? 'Partout au Canada' : 'Across Canada';
  }

  constructor() {
    effect(() => {
      this.L.lang();
      this.seo.set('home');
      // Mirrors the six questions rendered in the FAQ section of this page.
      this.jsonLd.set('ld-faq', faqPage(
        [1, 2, 3, 4, 5, 6].map(n => ({
          q: this.L.t(`faq_q${n}`),
          a: this.L.t(`faq_a${n}`),
        }))
      ));
    });
  }
}
