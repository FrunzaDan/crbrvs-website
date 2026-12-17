import { isPlatformBrowser } from '@angular/common';
import {
  DOCUMENT,
  Injectable,
  InjectionToken,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';

/** The visitor's answer to the analytics question. */
export type AnalyticsConsent = 'granted' | 'denied';

/** Where the answer is kept, in the visitor's own browser. */
export const CONSENT_STORAGE_KEY = 'analytics-consent';

/** Turns collection on or off once analytics is running. */
export interface AnalyticsHandle {
  setEnabled(enabled: boolean): void;
}

/** Starts analytics, resolving to null where the browser can't run it. Replaced in tests. */
export const ANALYTICS_LOADER = new InjectionToken<
  () => Promise<AnalyticsHandle | null>
>('ANALYTICS_LOADER', {
  providedIn: 'root',
  factory: () => loadFirebaseAnalytics,
});

/** The cookies Google Analytics sets: `_ga` and one `_ga_<id>` per measurement ID. */
const ANALYTICS_COOKIE_PREFIX = '_ga';

/**
 * Asks before anything that tracks the visitor runs, as EU law requires:
 * Firebase Analytics is only loaded once the visitor has said yes, and the
 * answer can be changed at any time from the footer.
 */
@Injectable({
  providedIn: 'root',
})
export class ConsentService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly loadAnalytics = inject(ANALYTICS_LOADER);

  /** The visitor's answer; null until they have given one. */
  readonly choice = signal<AnalyticsConsent | null>(null);
  /**
   * False on the server and until the stored answer has been read in the
   * browser, so the banner is never prerendered and never flashes for
   * visitors who already answered.
   */
  readonly isReady = signal(false);
  /** True once the visitor has asked to change an earlier answer. */
  readonly wasReopened = signal(false);

  private analytics: Promise<AnalyticsHandle | null> | null = null;

  /** Reads the stored answer and starts analytics if it was yes. Call once, after the first render. */
  init(): void {
    if (!this.isBrowser) {
      return;
    }
    const stored = this.readStoredChoice();
    this.choice.set(stored);
    this.isReady.set(true);
    if (stored === 'granted') {
      this.startAnalytics();
    }
  }

  grant(): void {
    this.store('granted');
    this.startAnalytics();
  }

  deny(): void {
    this.store('denied');
    void this.stopAnalytics();
  }

  /** Forgets the answer, which shows the banner again. */
  reopen(): void {
    this.wasReopened.set(true);
    this.choice.set(null);
  }

  private store(choice: AnalyticsConsent): void {
    this.choice.set(choice);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Storage can be blocked; the answer then only lasts for this visit.
    }
  }

  private readStoredChoice(): AnalyticsConsent | null {
    try {
      const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
      return stored === 'granted' || stored === 'denied' ? stored : null;
    } catch {
      return null;
    }
  }

  private startAnalytics(): void {
    if (!this.isBrowser) {
      return;
    }
    if (this.analytics) {
      // Started earlier in this visit, then turned off: turn it back on.
      void this.analytics.then((handle) => handle?.setEnabled(true));
      return;
    }
    this.analytics = this.loadAnalytics().catch((error: unknown) => {
      console.error('Analytics could not be started:', error);
      return null;
    });
  }

  private async stopAnalytics(): Promise<void> {
    const handle = await this.analytics;
    handle?.setEnabled(false);
    this.deleteAnalyticsCookies();
  }

  /** Removes the cookies analytics set, on the host and on its parent domain. */
  private deleteAnalyticsCookies(): void {
    const hostname = this.document.location.hostname;
    const domains = ['', `; domain=${hostname}`, `; domain=.${hostname}`];
    for (const cookie of this.document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (name.startsWith(ANALYTICS_COOKIE_PREFIX)) {
        for (const domain of domains) {
          this.document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
        }
      }
    }
  }
}

/** Analytics isn't needed to render the page, so it loads in its own chunk, and only with consent. */
async function loadFirebaseAnalytics(): Promise<AnalyticsHandle | null> {
  const [
    { getAnalytics, isSupported, setAnalyticsCollectionEnabled },
    { firebaseApp },
  ] = await Promise.all([import('firebase/analytics'), import('../firebase')]);
  if (!(await isSupported())) {
    return null;
  }
  const analytics = getAnalytics(firebaseApp);
  return {
    setEnabled: (enabled) => setAnalyticsCollectionEnabled(analytics, enabled),
  };
}
