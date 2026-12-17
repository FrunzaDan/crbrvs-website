import { Component, DestroyRef, OnInit, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BackToTopComponent } from '../back-to-top/back-to-top.component';
import { ContactComponent } from '../contact/contact.component';
import { FooterComponent } from '../footer/footer.component';
import { MerchComponent } from '../merch/merch.component';
import { MusicComponent } from '../music/music.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { MerchCatalogService } from '../../services/merch-catalog.service';
import { MusicCatalogService } from '../../services/music-catalog.service';
import { SeoService } from '../../services/seo.service';
import { StructuredDataService } from '../../services/structured-data.service';
import { ARTIST_PROFILES } from '../../shared/artist';
import { buildHomePageGraph } from '../../shared/structured-data';

const DESCRIPTION =
  'Cerb (formerly CRBRVS) is a rapper from Romania. Play his songs, watch his latest videos, get his merch and find him on Spotify, Apple Music, Tidal and YouTube.';
const IMAGE = '/assets/images/og-image.jpg';

@Component({
  selector: 'app-main-page',
  imports: [
    NavbarComponent,
    MusicComponent,
    MerchComponent,
    ContactComponent,
    FooterComponent,
    BackToTopComponent,
  ],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.css',
})
export class MainPageComponent implements OnInit {
  private readonly seoService = inject(SeoService);
  private readonly structuredData = inject(StructuredDataService);
  private readonly title = inject(Title);
  private readonly songs = inject(MusicCatalogService).songs;
  private readonly merchItems = inject(MerchCatalogService).items;

  constructor() {
    // Rebuilt as the songs and merch load, so the prerendered page lists them all.
    effect(() => {
      this.structuredData.setJsonLd(
        buildHomePageGraph(
          {
            title: this.title.getTitle(),
            description: DESCRIPTION,
            image: IMAGE,
          },
          this.songs(),
          this.merchItems(),
        ),
      );
    });
    inject(DestroyRef).onDestroy(() => this.structuredData.removeJsonLd());
  }

  ngOnInit(): void {
    this.seoService.updateMetaTags({
      description: DESCRIPTION,
      path: '/',
      image: IMAGE,
    });
    this.structuredData.setProfileLinks(ARTIST_PROFILES);
  }
}
