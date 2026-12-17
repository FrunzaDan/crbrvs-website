import { Component, DOCUMENT, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CookieBannerComponent } from './components/cookie-banner/cookie-banner.component';
import { ConsentService } from './services/consent.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CookieBannerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly document = inject(DOCUMENT);

  constructor() {
    // The stored answer lives in the browser, so it is read after the first render.
    const consent = inject(ConsentService);
    afterNextRender(() => consent.init());
  }

  /**
   * Moves focus to the main content in place. Following the `#main-content` link
   * would resolve against `<base href="/">` and open the home page from `/404`.
   */
  skipToMainContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('main-content')?.focus();
  }
}
