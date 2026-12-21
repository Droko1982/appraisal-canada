import { Route, Routes } from '@angular/router';
import { CITY_INDEX, CITY_LOADERS } from './data/generated/cities';
import { SERVICE_INDEX, SERVICE_LOADERS } from './data/generated/services';
import { ARTICLE_INDEX, ARTICLE_LOADERS } from './data/generated/articles';
import { PROVINCE_LINKS, REGION_LINKS } from './data/generated/slugs';
import { toFrench } from './services/paths';

/** One static route per language, so each URL is prerendered. */
function both(path: string, route: Omit<Route, 'path'>): Routes {
  return [path, toFrench(path)].map(p => ({ ...route, path: p.slice(1), pathMatch: 'full' as const }));
}

const doc = () => import('./components/doc/doc.component').then(m => m.DocComponent);
const area = () => import('./components/area/area.component').then(m => m.AreaComponent);

export const SITE_ROUTES: Routes = [
  ...both('/', { loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent) }),
  ...both('/services', { loadComponent: () => import('./components/services/services.component').then(m => m.ServicesComponent) }),
  ...both('/contact', { loadComponent: () => import('./components/contact/contact.component').then(m => m.ContactComponent) }),
  ...both('/about', { loadComponent: () => import('./components/about/about.component').then(m => m.AboutComponent) }),
  ...both('/appraisers', { loadComponent: () => import('./components/appraisers/appraisers.component').then(m => m.AppraisersComponent) }),
  ...both('/resources', { loadComponent: () => import('./components/resources/resources.component').then(m => m.ResourcesComponent) }),
  ...both('/privacy', { loadComponent: () => import('./components/privacy/privacy.component').then(m => m.PrivacyComponent) }),
  ...SERVICE_INDEX.flatMap(s => both(`/services/${s.slug}`, { loadComponent: doc, data: { kind: 'services' }, resolve: { doc: SERVICE_LOADERS[s.slug] } })),
  ...ARTICLE_INDEX.flatMap(a => both(`/resources/${a.slug}`, { loadComponent: doc, data: { kind: 'resources' }, resolve: { doc: ARTICLE_LOADERS[a.slug] } })),
  ...both('/appraisal', { loadComponent: area, data: { kind: 'all' } }),
  ...PROVINCE_LINKS.flatMap(p => both(`/appraisal/${p.slug}`, { loadComponent: area, data: { kind: 'province', slug: p.slug } })),
  ...CITY_INDEX.flatMap(c => both(`/appraisal/${c.slug}`, {
    loadComponent: () => import('./components/city/city.component').then(m => m.CityComponent),
    resolve: { city: CITY_LOADERS[c.slug] },
  })),
  // Regional hubs: only those with "published": true in src/content/regions.
  ...REGION_LINKS.flatMap(r => both(`/areas/${r.slug}`, { loadComponent: area, data: { kind: 'region', slug: r.slug } })),
];
