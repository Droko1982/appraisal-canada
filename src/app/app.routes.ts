import { Routes } from '@angular/router';
import { ContactComponent } from './components/contact/contact.component';
import { ServicesComponent } from './components/services/services.component';
import { PrivacyComponent } from './components/privacy/privacy.component';
import { AppraisersComponent } from './components/appraisers/appraisers.component';
import { ResourcesComponent } from './components/resources/resources.component';
import { ArticleComponent } from './components/resources/article.component';
import { ARTICLES } from './data/articles';

export const routes: Routes = [
    // Home lists every town page, so it is lazy for the same reason as local.routes.ts.
    { path: '', pathMatch: 'full', loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent) },
    { path: 'contact', component: ContactComponent },
    { path: 'services', component: ServicesComponent },
    { path: 'appraisers', component: AppraisersComponent },
    { path: 'resources', component: ResourcesComponent },
    ...ARTICLES.map(a => ({
        path: `resources/${a.slug}`,
        component: ArticleComponent,
        data: { slug: a.slug },
    })),
    { path: 'privacy', component: PrivacyComponent },
    // City landing pages and regional hubs (lazy: see local.routes.ts)
    { path: '', loadChildren: () => import('./local.routes').then(m => m.LOCAL_ROUTES) },
    { path: "**", pathMatch: "full", redirectTo: "" }
];
