import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  private readonly consent = inject(ConsentService);

  /** Set when the page is prerendered, so each build carries the current year. */
  readonly year = new Date().getFullYear();

  openCookieSettings(): void {
    this.consent.reopen();
  }
}
