import { Routes } from '@angular/router';

export const routes: Routes = [
  // The page list (every city, service and article) lives in its own lazy chunk.
  { path: '', loadChildren: () => import('./site.routes').then(m => m.SITE_ROUTES) },
  { path: '**', redirectTo: '' },
];
