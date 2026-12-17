import { TestBed } from '@angular/core/testing';
import { StructuredDataService } from './structured-data.service';

describe('StructuredDataService', () => {
  let service: StructuredDataService;

  const scripts = () =>
    document.head.querySelectorAll('script[type="application/ld+json"]');
  const meLinks = () => document.head.querySelectorAll('link[rel="me"]');

  beforeEach(() => {
    document.head
      .querySelectorAll('script, link[rel="me"]')
      .forEach((element) => element.remove());
    TestBed.configureTestingModule({});
    service = TestBed.inject(StructuredDataService);
  });

  it('keeps a single JSON-LD script, holding the latest data', () => {
    service.setJsonLd({ name: 'first' });
    service.setJsonLd({ name: 'second' });

    expect(scripts().length).toBe(1);
    expect(JSON.parse(scripts()[0].textContent ?? '')).toEqual({
      name: 'second',
    });
  });

  it('escapes text that could close the script element', () => {
    service.setJsonLd({ name: '</script><script>alert(1)</script>' });

    expect(scripts()[0].textContent).not.toContain('</script>');
    expect(JSON.parse(scripts()[0].textContent ?? '').name).toBe(
      '</script><script>alert(1)</script>',
    );
  });

  it('removes the JSON-LD', () => {
    service.setJsonLd({ name: 'gone' });
    service.removeJsonLd();
    expect(scripts().length).toBe(0);
  });

  it('adds one rel="me" link per profile without duplicating them', () => {
    const profiles = [
      { platform: 'Spotify', url: 'https://open.spotify.com/artist/x' },
      { platform: 'Instagram', url: 'https://www.instagram.com/x/' },
    ];
    service.setProfileLinks(profiles);
    service.setProfileLinks(profiles);

    expect(
      Array.from(meLinks()).map((link) => link.getAttribute('href')),
    ).toEqual(profiles.map((profile) => profile.url));
  });
});
