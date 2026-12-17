import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { ArtistProfile } from '../shared/artist';

const JSON_LD_ID = 'structured-data';
const PROFILE_LINK_ATTRIBUTE = 'data-artist-profile';

/**
 * Writes structured data and profile links into the page head. Pages are
 * prerendered, so what is written while rendering on the server is what
 * search engines read without running any script.
 */
@Injectable({
  providedIn: 'root',
})
export class StructuredDataService {
  private readonly document = inject(DOCUMENT);

  /** Puts the JSON-LD in the head, replacing any written before. */
  setJsonLd(data: object): void {
    let script = this.document.getElementById(JSON_LD_ID);
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    // `<` is escaped so that no text in the data can close the script element.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  removeJsonLd(): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
  }

  /**
   * Adds a `<link rel="me">` for each profile, which tells search engines and
   * sites such as Mastodon that those profiles belong to the owner of this site.
   */
  setProfileLinks(profiles: readonly ArtistProfile[]): void {
    this.document.head
      .querySelectorAll(`link[${PROFILE_LINK_ATTRIBUTE}]`)
      .forEach((link) => link.remove());

    for (const profile of profiles) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'me');
      link.setAttribute('href', profile.url);
      link.setAttribute(PROFILE_LINK_ATTRIBUTE, profile.platform);
      this.document.head.appendChild(link);
    }
  }
}
