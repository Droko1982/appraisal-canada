import { Component, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet, Scroll } from '@angular/router';
import { filter, first } from 'rxjs';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { LanguageService } from './services/language.service';
import { SCROLLING } from './app.config';
import { absolute } from './services/paths';

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FooterComponent, HeaderComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  public L = inject(LanguageService);
  private doc = inject(DOCUMENT);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) { return; }
    const router = inject(Router);

    // Angular may start after the visitor has scrolled, and the router would then jump to the top
    // of the page they are already reading. Turn its scrolling on once that first pass is over.
    router.events.pipe(first(e => e instanceof Scroll)).subscribe(() => setTimeout(() => {
      SCROLLING.scrollPositionRestoration = SCROLLING.anchorScrolling = 'enabled';
      history.scrollRestoration = 'manual';
    }));

    // GA4 only auto-tracks the initial load; report in-app navigations ourselves.
    let initial = true;
    router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(e => {
      if (!initial) {
        const url = absolute(e.urlAfterRedirects);
        window.gtag?.('event', 'page_view', {
          page_path: new URL(url).pathname, page_location: url, page_title: this.doc.title, language: this.L.lang(),
        });
      }
      initial = false;
    });
  }

  /** Move focus without adding a history entry. Before Angular starts, the plain link does the job. */
  skip(ev: Event): void {
    ev.preventDefault();
    const main = this.doc.getElementById('main');
    main?.focus();
    main?.scrollIntoView();
  }
}
