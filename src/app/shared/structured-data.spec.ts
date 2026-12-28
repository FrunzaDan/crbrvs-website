import { MerchItem } from '../interfaces/merch-item';
import { Song } from '../interfaces/song';
import { SITE_URL } from '../services/seo.service';
import { ARTIST_PROFILES } from './artist';
import { buildHomePageGraph } from './structured-data';

type Node = Record<string, unknown>;

describe('buildHomePageGraph', () => {
  const page = {
    title: 'Cerb (CRBRVS) – Romanian Rapper',
    description: 'Official website.',
    image: '/assets/images/og-image.jpg',
  };
  const songs: Song[] = [
    {
      title: 'In the backseat',
      artwork: '/assets/MusicPlayer/playerImages/music-1.webp',
      src: '/assets/MusicPlayer/playerSongs/music-1.mp3',
    },
  ];
  const merch: MerchItem[] = [
    {
      id: 1,
      title: 'T-Shirt',
      price: 90,
      description: "'Make Love' T-Shirt",
      src: '/assets/images/merch/merch-1.webp',
      width: 1000,
      height: 966,
    },
  ];

  const graph = buildHomePageGraph(page, songs, merch)['@graph'] as Node[];
  const ofType = (type: string) => graph.filter((n) => n['@type'] === type);

  it('links the artist to every profile', () => {
    const [artist] = ofType('MusicGroup');
    expect(artist['sameAs']).toEqual(ARTIST_PROFILES.map((p) => p.url));
  });

  it('offers a listen action for each streaming service only', () => {
    const [artist] = ofType('MusicGroup');
    const targets = (artist['potentialAction'] as Node[]).map(
      (action) => (action['target'] as Node)['urlTemplate'],
    );
    expect(targets).toEqual(
      ARTIST_PROFILES.filter((p) => p.isStreaming).map((p) => p.url),
    );
  });

  it('describes the page as the artist profile', () => {
    const [webpage] = ofType('ProfilePage');
    const [artist] = ofType('MusicGroup');
    expect(webpage['name']).toBe(page.title);
    expect(webpage['mainEntity']).toEqual({ '@id': artist['@id'] });
    expect(webpage['primaryImageOfPage']).toEqual({
      '@type': 'ImageObject',
      url: `${SITE_URL}/assets/images/og-image.jpg`,
    });
  });

  it('lists the songs as the artist’s recordings, with absolute addresses', () => {
    const [recording] = ofType('MusicRecording');
    const [artist] = ofType('MusicGroup');
    expect(recording['name']).toBe('In the backseat');
    expect(recording['byArtist']).toEqual({ '@id': artist['@id'] });
    expect((recording['audio'] as Node)['contentUrl']).toBe(
      `${SITE_URL}/assets/MusicPlayer/playerSongs/music-1.mp3`,
    );
    expect(artist['track']).toEqual([{ '@id': recording['@id'] }]);
  });

  it('lists the merch as products priced in lei', () => {
    const [product] = ofType('Product');
    expect(product['name']).toBe("Cerb 'Make Love' T-Shirt");
    expect(product['image']).toBe(
      `${SITE_URL}/assets/images/merch/merch-1.webp`,
    );
    expect(product['offers']).toMatchObject({
      price: '90.00',
      priceCurrency: 'RON',
      availability: 'https://schema.org/BackOrder',
      hasMerchantReturnPolicy: {
        applicableCountry: 'RO',
        merchantReturnDays: 14,
      },
    });
  });

  it('gives every node a unique id', () => {
    const graphIds = graph.map((n) => n['@id']);
    expect(new Set(graphIds).size).toBe(graphIds.length);
  });
});
