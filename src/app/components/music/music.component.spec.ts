import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MusicComponent } from './music.component';

describe('MusicComponent', () => {
  let fixture: ComponentFixture<MusicComponent>;
  let playSpy: ReturnType<typeof vi.fn>;
  let matchMediaMock: ReturnType<typeof vi.fn>;
  let pauseSpy: ReturnType<typeof vi.fn>;
  let observer: FakeIntersectionObserver | undefined;

  /** Stands in for jsdom's missing IntersectionObserver; tests call `intersect` to simulate scrolling. */
  class FakeIntersectionObserver {
    readonly observe = vi.fn();
    readonly disconnect = vi.fn();
    constructor(
      private readonly callback: (
        entries: { isIntersecting: boolean }[],
      ) => void,
    ) {
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      observer = this;
    }
    intersect(isIntersecting: boolean): void {
      this.callback([{ isIntersecting }]);
    }
  }

  function configure(): void {
    TestBed.configureTestingModule({
      imports: [MusicComponent],
    });

    fixture = TestBed.createComponent(MusicComponent);
  }

  function stubReducedMotion(matches: boolean): void {
    matchMediaMock = vi.fn().mockReturnValue({ matches });
    vi.stubGlobal('matchMedia', matchMediaMock);
  }

  beforeEach(() => {
    // jsdom's HTMLMediaElement stubs throw "not implemented" for play()/load(),
    // and MusicComponent renders both a <video> and an app-music-player that
    // touch these on init.
    playSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockResolvedValue();
    pauseSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(
      () => {},
    );
    observer = undefined;
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  });

  afterEach(() => {
    // Destroy explicitly (and before restoring mocks) so the child
    // app-music-player's ngOnDestroy cleanup still hits the mocked
    // pause()/load(), instead of jsdom's real "not implemented" stubs.
    fixture?.destroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('in the browser', () => {
    beforeEach(() => configure());

    it('does not load or play the teaser before it nears the screen', () => {
      stubReducedMotion(false);

      fixture.detectChanges(); // runs the afterNextRender hook

      expect(matchMediaMock).toHaveBeenCalledWith(
        '(prefers-reduced-motion: reduce)',
      );
      const video = fixture.nativeElement.querySelector('video');
      expect(video.getAttribute('preload')).toBe('none');
      expect(observer?.observe).toHaveBeenCalledWith(video);
      expect(playSpy).not.toHaveBeenCalled();
    });

    it('plays the teaser when it scrolls into view and pauses it when it leaves', () => {
      stubReducedMotion(false);
      fixture.detectChanges();

      observer!.intersect(true);
      expect(playSpy).toHaveBeenCalledTimes(1);

      observer!.intersect(false);
      expect(pauseSpy).toHaveBeenCalled();
    });

    it('does not play the teaser video when the user prefers reduced motion', () => {
      stubReducedMotion(true);

      fixture.detectChanges();

      expect(observer).toBeUndefined();
      expect(playSpy).not.toHaveBeenCalled();
    });

    it('plays the teaser right away where IntersectionObserver is missing', () => {
      vi.stubGlobal('IntersectionObserver', undefined);
      stubReducedMotion(false);

      fixture.detectChanges();

      expect(playSpy).toHaveBeenCalled();
    });

    it('swallows a rejected play() promise instead of throwing', () => {
      stubReducedMotion(false);
      playSpy.mockRejectedValue(new Error('autoplay blocked'));
      fixture.detectChanges();

      expect(() => observer!.intersect(true)).not.toThrow();
    });

    it('stops observing when destroyed', () => {
      stubReducedMotion(false);
      fixture.detectChanges();

      fixture.destroy();

      expect(observer!.disconnect).toHaveBeenCalled();
    });
  });

  // There is no server case to test here: the video is started from an
  // `afterNextRender` hook, which Angular never runs during server rendering
  // (the production prerender exercises that path).
});
