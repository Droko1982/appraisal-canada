import { Routes } from '@angular/router';
import { CityComponent } from './components/city/city.component';
import { RegionComponent } from './components/region/region.component';
import { CITIES } from './data/cities';
import { REGIONS } from './data/regions';

/**
 * Local SEO pages, loaded lazily. The trilingual town copy is the largest thing
 * in the app; keeping it (and everything that imports it) out of app.routes.ts
 * keeps it out of the initial bundle that every visitor downloads. The prerender
 * step still discovers each static path below and writes it out as HTML.
 */

/**
 * Mounted at the empty path with full paths here, rather than under an
 * 'appraisal' / 'areas' parent: a parent route would itself be prerendered as
 * /appraisal/ and /areas/, publishing two stray copies of the home page.
 */
export const LOCAL_ROUTES: Routes = [
    // /appraisal/<slug> — one static path per town so each is prerendered.
    ...CITIES.map(c => ({
        path: `appraisal/${c.slug}`,
        component: CityComponent,
        data: { slug: c.slug },
    })),
    // /areas/<slug> — regional hubs linking down to every town page in the region.
    ...REGIONS.map(r => ({
        path: `areas/${r.slug}`,
        component: RegionComponent,
        data: { slug: r.slug },
    })),
];
