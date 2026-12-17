import { ViewportScroller } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ScrollerService {
  private readonly viewportScroller = inject(ViewportScroller);

  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  private scrollHorizontally(
    container: Element | null,
    offset: number,
    direction: 'left' | 'right',
  ): void {
    if (!container) {
      return;
    }

    const { scrollWidth, clientWidth, scrollLeft } = container;
    const maxScrollLeft = scrollWidth - clientWidth;
    let newScrollLeft =
      direction === 'left'
        ? Math.max(scrollLeft - offset, 0)
        : scrollLeft + offset;

    newScrollLeft =
      direction === 'left'
        ? Math.max(newScrollLeft, 0)
        : Math.min(newScrollLeft, maxScrollLeft);

    container.scrollTo({ behavior: 'smooth', left: newScrollLeft });
  }

  /**
   * Distance from one child of the container to the next (item width + gap),
   * so a scroll moves exactly one item and lands on a snap point.
   * Returns null when there is nothing to measure.
   */
  private itemStep(container: Element): number | null {
    const [first, second] = Array.from(container.children ?? []);
    if (!first) {
      return null;
    }
    const firstRect = first.getBoundingClientRect();
    const step = second
      ? second.getBoundingClientRect().left - firstRect.left
      : firstRect.width;
    return step > 0 ? step : null;
  }

  private resolveOffset(container: Element | null, offset?: number): number {
    if (offset !== undefined) {
      return offset;
    }
    return (container && this.itemStep(container)) ?? 400;
  }

  // Scroll left by the given offset, or by one item when omitted (fallback: 400)
  scrollToLeft(container: Element | null, offset?: number): void {
    this.scrollHorizontally(
      container,
      this.resolveOffset(container, offset),
      'left',
    );
  }

  // Scroll right by the given offset, or by one item when omitted (fallback: 400)
  scrollToRight(container: Element | null, offset?: number): void {
    this.scrollHorizontally(
      container,
      this.resolveOffset(container, offset),
      'right',
    );
  }
}
