import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../services/seo.service';
import { ARTIST } from '../../shared/artist';
import { FooterComponent } from '../footer/footer.component';

/** When the policy below last changed; update it with every change to the text. */
export const PRIVACY_POLICY_UPDATED = '17 December 2026';

@Component({
  selector: 'app-privacy-policy',
  imports: [RouterLink, FooterComponent],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css',
})
export class PrivacyPolicyComponent implements OnInit {
  private readonly seoService = inject(SeoService);

  readonly updated = PRIVACY_POLICY_UPDATED;
  readonly email = ARTIST.emails[0];

  ngOnInit(): void {
    this.seoService.updateMetaTags({
      description:
        'How the official website of Cerb (Andrei Cerga) handles your personal data: the contact form, analytics cookies, embedded YouTube videos and your rights.',
      path: '/privacy',
    });
  }
}
