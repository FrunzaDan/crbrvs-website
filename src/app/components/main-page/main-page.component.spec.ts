import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MerchItem } from '../../interfaces/merch-item';
import { Song } from '../../interfaces/song';
import { MerchCatalogService } from '../../services/merch-catalog.service';
import { MusicCatalogService } from '../../services/music-catalog.service';
import { SeoService } from '../../services/seo.service';
import { ARTIST_PROFILES } from '../../shared/artist';
import { MainPageComponent } from './main-page.component';

describe('MainPageComponent', () => {
  let fixture: ComponentFixture<MainPageComponent>;
  let seoService: { updateMetaTags: ReturnType<typeof vi.fn> };
  const songs = signal<readonly Song[]>([]);
  const merchItems = signal<readonly MerchItem[]>([]);

  const jsonLd = () => {
    const script = document.head.querySelector(
      'script[type="application/ld+json"]',
    );
    return script ? JSON.parse(script.textContent ?? '') : undefined;
  };
  const graphTypes = () =>
    (jsonLd()['@graph'] as { '@type': string }[]).map((node) => node['@type']);

  beforeEach(() => {
    document.head
      .querySelectorAll('script, link[rel="me"]')
      .forEach((element) => element.remove());
    seoService = { updateMetaTags: vi.fn() };
    songs.set([]);
    merchItems.set([]);

    TestBed.configureTestingModule({
      imports: [MainPageComponent],
      providers: [
        { provide: SeoService, useValue: seoService },
        { provide: MusicCatalogService, useValue: { songs } },
        { provide: MerchCatalogService, useValue: { items: merchItems } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });
    // Child components (navbar, music, merch, contact, footer, back-to-top)
    // have their own dedicated specs; this test only cares about the SEO
    // wiring, so their tags are left unresolved via NO_ERRORS_SCHEMA.
    TestBed.overrideComponent(MainPageComponent, {
      set: { imports: [], schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(MainPageComponent);
  });

  it('sets the homepage meta tags on init', () => {
    fixture.detectChanges();

    expect(seoService.updateMetaTags).toHaveBeenCalledWith(
      expect.objectContaining({
        path: '/',
        image: '/assets/images/og-image.jpg',
      }),
    );
  });

  it('links every profile of the artist from the head', () => {
    fixture.detectChanges();

    const hrefs = Array.from(
      document.head.querySelectorAll('link[rel="me"]'),
    ).map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(ARTIST_PROFILES.map((profile) => profile.url));
  });

  it('keeps the structured data in step with the songs and merch', () => {
    fixture.detectChanges();
    expect(graphTypes()).not.toContain('MusicRecording');

    songs.set([{ title: 'Later', artwork: '/a.webp', src: '/a.mp3' }]);
    merchItems.set([
      {
        id: 4,
        title: 'CD',
        price: 60,
        description: "'Life Streaming' CD",
        src: '/m.webp',
        width: 1,
        height: 1,
      },
    ]);
    fixture.detectChanges();

    expect(graphTypes()).toContain('MusicRecording');
    expect(graphTypes()).toContain('Product');
  });

  it('removes the structured data when the page is left', () => {
    fixture.detectChanges();
    expect(jsonLd()).toBeDefined();

    fixture.destroy();
    expect(jsonLd()).toBeUndefined();
  });
});
