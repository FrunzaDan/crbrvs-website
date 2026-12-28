import { MerchItem } from '../interfaces/merch-item';
import { Song } from '../interfaces/song';
import { SITE_URL } from '../services/seo.service';
import { ARTIST, ARTIST_PROFILES } from './artist';

/**
 * The home page's structured data (schema.org JSON-LD), from which search
 * engines learn who the artist is, where else they are found and what the
 * page offers: https://developers.google.com/search/docs/appearance/structured-data
 */

type JsonLd = Record<string, unknown>;

const HOME_URL = `${SITE_URL}/`;
const ids = {
  website: `${HOME_URL}#website`,
  webpage: `${HOME_URL}#webpage`,
  artist: `${HOME_URL}#artist`,
  person: `${HOME_URL}#person`,
  logo: `${HOME_URL}#logo`,
};

export interface HomePageInfo {
  readonly title: string;
  readonly description: string;
  /** The page's main picture, such as `/assets/images/og-image.jpg`. */
  readonly image: string;
}

const absolute = (path: string) => SITE_URL + path;

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function website(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: HOME_URL,
    name: 'Cerb Rap Hive',
    alternateName: [ARTIST.name, ...ARTIST.alternateNames],
    inLanguage: 'en',
    publisher: { '@id': ids.artist },
    about: { '@id': ids.artist },
  };
}

function webpage(page: HomePageInfo): JsonLd {
  return {
    '@type': 'ProfilePage',
    '@id': ids.webpage,
    url: HOME_URL,
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': ids.website },
    mainEntity: { '@id': ids.artist },
    about: { '@id': ids.artist },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: absolute(page.image),
    },
    relatedLink: ARTIST_PROFILES.map((profile) => profile.url),
  };
}

function artist(songs: readonly Song[]): JsonLd {
  return {
    '@type': 'MusicGroup',
    '@id': ids.artist,
    name: ARTIST.name,
    alternateName: [...ARTIST.alternateNames],
    description: ARTIST.description,
    url: HOME_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': ids.logo,
      url: absolute(ARTIST.logo.path),
      width: ARTIST.logo.width,
      height: ARTIST.logo.height,
    },
    image: ARTIST.photos.map(absolute),
    genre: [...ARTIST.genres],
    foundingLocation: {
      '@type': 'Country',
      name: ARTIST.country.name,
    },
    member: { '@id': ids.person },
    email: ARTIST.emails[0],
    telephone: ARTIST.telephone,
    contactPoint: ARTIST.emails.map((email) => ({
      '@type': 'ContactPoint',
      contactType: 'bookings and inquiries',
      email,
      telephone: ARTIST.telephone,
      availableLanguage: ['English', 'Romanian'],
    })),
    sameAs: ARTIST_PROFILES.map((profile) => profile.url),
    potentialAction: ARTIST_PROFILES.filter(
      (profile) => profile.isStreaming,
    ).map((profile) => ({
      '@type': 'ListenAction',
      name: `Listen to ${ARTIST.name} on ${profile.platform}`,
      target: {
        '@type': 'EntryPoint',
        urlTemplate: profile.url,
      },
    })),
    track: songs.map((song) => ({ '@id': songId(song) })),
  };
}

function person(): JsonLd {
  return {
    '@type': 'Person',
    '@id': ids.person,
    name: ARTIST.realName,
    alternateName: [ARTIST.realNameAlternate, ARTIST.name],
    jobTitle: 'Rapper',
    nationality: { '@type': 'Country', name: ARTIST.country.name },
    memberOf: { '@id': ids.artist },
    url: HOME_URL,
  };
}

function songId(song: Song): string {
  return `${HOME_URL}#song-${slug(song.title)}`;
}

function recording(song: Song): JsonLd {
  return {
    '@type': 'MusicRecording',
    '@id': songId(song),
    name: song.title,
    url: `${HOME_URL}#music`,
    byArtist: { '@id': ids.artist },
    genre: [...ARTIST.genres],
    image: absolute(song.artwork),
    audio: {
      '@type': 'AudioObject',
      contentUrl: absolute(song.src),
      encodingFormat: 'audio/mpeg',
    },
  };
}

/** The descriptions in `merch-list.json` quote the design's name, as in `'Make Love' T-Shirt`. */
function product(item: MerchItem): JsonLd {
  const name = `${ARTIST.name} ${item.description || item.title}`;
  return {
    '@type': 'Product',
    '@id': `${HOME_URL}#merch-${item.id}`,
    name,
    description: `Official ${ARTIST.name} merch: ${item.description || item.title}.`,
    category: item.title,
    image: absolute(item.src),
    brand: { '@type': 'Brand', name: ARTIST.name },
    offers: {
      '@type': 'Offer',
      url: `${HOME_URL}#merch`,
      price: item.price.toFixed(2),
      priceCurrency: 'RON',
      // Nothing is kept in stock: items are restocked when someone orders.
      availability: 'https://schema.org/BackOrder',
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: ARTIST.country.code,
        returnPolicyCategory:
          'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
      },
      seller: { '@id': ids.artist },
    },
  };
}

/** Everything about the home page, as one JSON-LD graph. */
export function buildHomePageGraph(
  page: HomePageInfo,
  songs: readonly Song[],
  merch: readonly MerchItem[],
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      website(),
      webpage(page),
      artist(songs),
      person(),
      ...songs.map(recording),
      ...merch.map(product),
    ],
  };
}
