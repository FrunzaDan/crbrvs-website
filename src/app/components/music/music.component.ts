import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { MusicPlayerComponent } from '../music-player/music-player.component';

/** How far below the screen the teaser starts loading, so it's already playing when it scrolls in. */
const TEASER_PRELOAD_MARGIN = '200px 0px';

@Component({
  selector: 'app-music',
  imports: [MusicPlayerComponent, NgOptimizedImage],
  templateUrl: './music.component.html',
  styleUrl: './music.component.css',
})
export class MusicComponent {
  private readonly teaserVideo =
    viewChild<ElementRef<HTMLVideoElement>>('teaserVideo');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Render hooks only run in the browser, so this never touches `window` on the server.
    afterNextRender(() => {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const video = this.teaserVideo()?.nativeElement;
      if (prefersReducedMotion || !video) {
        return;
      }

      // The teaser is far down the page and is 2 MB: it is only downloaded and
      // played while near the screen, and paused again once scrolled away.
      if (typeof IntersectionObserver === 'undefined') {
        playTeaser(video);
        return;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            playTeaser(video);
          } else {
            video.pause();
          }
        },
        { rootMargin: TEASER_PRELOAD_MARGIN },
      );
      observer.observe(video);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

function playTeaser(video: HTMLVideoElement): void {
  video.play().catch(() => {
    // Autoplay can be blocked by the browser; the teaser then shows its poster.
  });
}
