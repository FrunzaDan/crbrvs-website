/**
 * Who the site is about, and every place the artist can be found online.
 * The structured data (JSON-LD) and the `rel="me"` links in the page head are
 * built from this, so a new profile only needs to be added here, and in
 * `src/llms.txt` and the templates if it should also be shown on the page.
 */

export interface ArtistProfile {
  /** The platform, such as `Spotify`. */
  readonly platform: string;
  readonly url: string;
  /** A streaming service where the music can be played. */
  readonly isStreaming?: boolean;
}

export const ARTIST = {
  name: 'Cerb',
  /** Earlier stage names, still used on some platforms. */
  alternateNames: ['CRBRVS'],
  realName: 'Andrei Cerga',
  /** The real name in Romanian order, as people in Romania may search for it. */
  realNameAlternate: 'Cerga Andrei',
  country: { name: 'Romania', code: 'RO' },
  genres: ['Hip hop', 'Rap'],
  description:
    'Cerb (formerly CRBRVS) is a rapper from Romania, real name Andrei Cerga. His official website, with his songs, latest videos, merch and contact details.',
  emails: ['cergaandrei2@gmail.com', 'crbrvsraps@gmail.com'],
  telephone: '+40744210017',
  logo: { path: '/assets/images/crbrvs_logo.png', width: 320, height: 226 },
  /** Photos of the artist, used as the page's pictures in search results. */
  photos: [
    '/assets/images/og-image.jpg',
    '/assets/images/crbrvs1.webp',
    '/assets/images/crbrvs3.webp',
    '/assets/images/crbrvs4.webp',
  ],
} as const;

export const ARTIST_PROFILES: readonly ArtistProfile[] = [
  {
    platform: 'Spotify',
    url: 'https://open.spotify.com/artist/3vfyVEeNyjFW0lFZHFdhTA',
    isStreaming: true,
  },
  {
    platform: 'Apple Music',
    url: 'https://music.apple.com/za/artist/CRBRVS/1498001976',
    isStreaming: true,
  },
  {
    platform: 'Tidal',
    url: 'https://tidal.com/artist/cerb/10841801',
    isStreaming: true,
  },
  {
    platform: 'YouTube Music',
    url: 'https://music.youtube.com/browse/UC1Ll1SubmTbLAiy5ZTWJzIQ',
    isStreaming: true,
  },
  {
    platform: 'Bandcamp',
    url: 'https://cerbraps.bandcamp.com/',
    isStreaming: true,
  },
  {
    platform: 'YouTube',
    url: 'https://www.youtube.com/channel/UCgwEGZvzNM-J6QkOcQ2ysrw',
  },
  { platform: 'YouTube', url: 'https://www.youtube.com/c/cerbtherapper' },
  { platform: 'Instagram', url: 'https://www.instagram.com/_cerbraps/' },
  { platform: 'Facebook', url: 'https://www.facebook.com/cerbraps' },
  { platform: 'Linktree', url: 'https://linktr.ee/cerb' },
];
