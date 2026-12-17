import {
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent.service';

/** Asks whether analytics may run. Shown until the visitor answers, and again from the footer's "Cookie settings". */
@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink],
  templateUrl: './cookie-banner.component.html',
  styleUrl: './cookie-banner.component.css',
})
export class CookieBannerComponent {
  private readonly consent = inject(ConsentService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly banner = viewChild<ElementRef<HTMLElement>>('banner');
  private focusBeforeReopen: HTMLElement | null = null;

  readonly isVisible = computed(
    () => this.consent.isReady() && this.consent.choice() === null,
  );

  constructor() {
    // When reopened from the footer, move focus into the banner, and back once answered.
    effect(() => {
      if (this.isVisible() && this.consent.wasReopened()) {
        const active = this.document.activeElement;
        this.focusBeforeReopen = active instanceof HTMLElement ? active : null;
        afterNextRender(() => this.banner()?.nativeElement.focus(), {
          injector: this.injector,
        });
      }
    });
  }

  accept(): void {
    this.consent.grant();
    this.restoreFocus();
  }

  decline(): void {
    this.consent.deny();
    this.restoreFocus();
  }

  private restoreFocus(): void {
    this.focusBeforeReopen?.focus({ preventScroll: true });
    this.focusBeforeReopen = null;
  }
}
