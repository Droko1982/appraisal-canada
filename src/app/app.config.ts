import { ApplicationConfig } from '@angular/core';
import { LocationStrategy } from '@angular/common';
import { InMemoryScrollingOptions, provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { routes } from './app.routes';
import { TrailingSlashStrategy } from './services/trailing-slash.strategy';

/**
 * Open new pages at the top (not at the old offset), restore it on back, support #quote links.
 * Off until the first navigation is done: see AppComponent.
 */
export const SCROLLING: InMemoryScrollingOptions = { scrollPositionRestoration: 'disabled', anchorScrolling: 'disabled' };

export const appConfig: ApplicationConfig = {
  providers: [
    // Blocking: every page is a lazy chunk, and hydration needs it loaded before the first render.
    provideRouter(routes, withEnabledBlockingInitialNavigation(), withInMemoryScrolling(SCROLLING)),
    { provide: LocationStrategy, useClass: TrailingSlashStrategy },
    provideClientHydration(),
  ]
};
