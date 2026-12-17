import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ANALYTICS_LOADER,
  AnalyticsHandle,
  CONSENT_STORAGE_KEY,
  ConsentService,
} from './consent.service';

describe('ConsentService', () => {
  let loader: ReturnType<typeof vi.fn<() => Promise<AnalyticsHandle | null>>>;
  let handle: {
    setEnabled: ReturnType<typeof vi.fn<(enabled: boolean) => void>>;
  };

  function create(platform: 'browser' | 'server' = 'browser'): ConsentService {
    TestBed.configureTestingModule({
      providers: [
        { provide: ANALYTICS_LOADER, useValue: loader },
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    return TestBed.inject(ConsentService);
  }

  beforeEach(() => {
    localStorage.clear();
    handle = { setEnabled: vi.fn<(enabled: boolean) => void>() };
    loader = vi.fn(() => Promise.resolve(handle));
  });

  afterEach(() => {
    localStorage.clear();
    document.cookie = '_ga=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('asks a first-time visitor, without starting analytics', () => {
    const service = create();
    expect(service.isReady()).toBe(false);

    service.init();

    expect(service.isReady()).toBe(true);
    expect(service.choice()).toBeNull();
    expect(loader).not.toHaveBeenCalled();
  });

  it('starts analytics on init when the visitor agreed on an earlier visit', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
    const service = create();

    service.init();

    expect(service.choice()).toBe('granted');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('does not start analytics when the visitor declined on an earlier visit', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'denied');
    const service = create();

    service.init();

    expect(service.choice()).toBe('denied');
    expect(loader).not.toHaveBeenCalled();
  });

  it('ignores a stored value it does not recognise', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'maybe');
    const service = create();

    service.init();

    expect(service.choice()).toBeNull();
  });

  it('does nothing on the server', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
    const service = create('server');

    service.init();

    expect(service.isReady()).toBe(false);
    expect(loader).not.toHaveBeenCalled();
  });

  it('remembers an acceptance and starts analytics', () => {
    const service = create();
    service.init();

    service.grant();

    expect(service.choice()).toBe('granted');
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('turns analytics off and removes its cookies when consent is withdrawn', async () => {
    const service = create();
    service.init();
    service.grant();
    document.cookie = '_ga=GA1.1.123; path=/';

    service.deny();
    await vi.waitFor(() =>
      expect(handle.setEnabled).toHaveBeenCalledWith(false),
    );

    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied');
    expect(document.cookie).not.toContain('_ga=');
  });

  it('turns analytics back on, without loading it twice, when accepted again', async () => {
    const service = create();
    service.init();
    service.grant();
    service.deny();

    service.grant();
    await vi.waitFor(() =>
      expect(handle.setEnabled).toHaveBeenLastCalledWith(true),
    );

    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('shows the question again when reopened', () => {
    const service = create();
    service.init();
    service.deny();

    service.reopen();

    expect(service.choice()).toBeNull();
    expect(service.wasReopened()).toBe(true);
  });

  it('keeps the answer for the visit when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const service = create();
    service.init();

    expect(() => service.grant()).not.toThrow();
    expect(service.choice()).toBe('granted');
    vi.restoreAllMocks();
  });

  it('logs instead of throwing when analytics fails to load', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    loader.mockRejectedValue(new Error('offline'));
    const service = create();
    service.init();

    service.grant();

    await vi.waitFor(() => expect(error).toHaveBeenCalled());
    vi.restoreAllMocks();
  });
});
