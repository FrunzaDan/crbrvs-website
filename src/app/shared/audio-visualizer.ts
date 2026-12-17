/**
 * Drives a row of equalizer bars from the audio that is actually playing.
 *
 * The media element is routed through a Web Audio AnalyserNode, then on to the
 * speakers, and on every animation frame each bar gets a `--level` custom
 * property between 0 and 1 that CSS turns into its height.
 *
 * It is decoration only: when Web Audio is unavailable (server rendering,
 * tests, old browsers) every method is a no-op, and any Web Audio error is
 * swallowed so playback itself is never affected.
 *
 * Routing a media element through Web Audio only works for same-origin audio
 * (or audio served with CORS headers); cross-origin audio would play silent.
 */
export class AudioVisualizer {
  /** Highest FFT bin used (~7 kHz at 48 kHz): the site's MP3s carry almost nothing above ~8 kHz. */
  private static readonly MAX_BIN = 19;
  /** Music gets quieter towards the treble (~2.5 dB per bin here); mostly undo that so every bar moves. */
  private static readonly TILT_DB_PER_BIN = 1.7;
  /** Tilt-corrected dB mapped to bar height 0 (floor) .. 1 (ceiling). */
  private static readonly FLOOR_DB = -82;
  private static readonly CEILING_DB = -22;

  private context: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private connectedElement: HTMLMediaElement | null = null;
  private data: Float32Array<ArrayBuffer> | null = null;
  private frameId: number | null = null;
  private bars: readonly HTMLElement[] = [];

  static isSupported(): boolean {
    return typeof window !== 'undefined' && 'AudioContext' in window;
  }

  /**
   * Connects the element to the analyser. Call it right before `play()`, from
   * the user's click where possible: browsers only let an AudioContext start
   * after a user gesture.
   */
  attach(element: HTMLMediaElement): void {
    if (!AudioVisualizer.isSupported()) return;

    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.75;
        this.analyser.connect(this.context.destination);
        this.data = new Float32Array(this.analyser.frequencyBinCount);
      }

      // Once routed through the context, the element is only audible while
      // the context runs, so make sure it is running on every play.
      if (this.context.state !== 'running') {
        void this.context.resume();
      }

      if (this.connectedElement !== element && this.analyser) {
        this.source?.disconnect();
        this.source = this.context.createMediaElementSource(element);
        this.source.connect(this.analyser);
        this.connectedElement = element;
      }
    } catch {
      // Visualizer is optional: leave playback alone.
    }
  }

  /** Starts updating the given bars every frame. */
  start(bars: readonly HTMLElement[]): void {
    this.bars = bars;
    if (!this.analyser || !this.data || this.frameId !== null) return;

    const analyser = this.analyser;
    const data = this.data;
    const { MAX_BIN, TILT_DB_PER_BIN, FLOOR_DB, CEILING_DB } = AudioVisualizer;
    const maxBin = Math.min(MAX_BIN, data.length - 1);
    // Spread the bars over bins 0..maxBin, slightly denser in the bass.
    const binFor = (i: number) =>
      Math.round(Math.pow(i / Math.max(bars.length - 1, 1), 1.2) * maxBin);

    const tick = () => {
      analyser.getFloatFrequencyData(data);
      this.bars.forEach((bar, i) => {
        const bin = binFor(i);
        const db = data[bin] + bin * TILT_DB_PER_BIN;
        const linear = (db - FLOOR_DB) / (CEILING_DB - FLOOR_DB);
        // Tuned on the site's songs: bass peaks on beats, mids/highs sit around 40-60% and move.
        // Curve > 1: quiet passages stay low, beats jump.
        const level = Math.pow(Math.min(Math.max(linear, 0), 1), 1.5);
        bar.style.setProperty('--level', level.toFixed(3));
      });
      this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  /** Stops updating and lets the bars fall back to rest. */
  stop(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
    this.bars.forEach((bar) => bar.style.setProperty('--level', '0'));
  }

  /** Stops and releases the audio context. */
  dispose(): void {
    this.stop();
    this.source?.disconnect();
    this.source = null;
    this.connectedElement = null;
    this.context?.close().catch(() => undefined); // already closed: fine
    this.context = null;
    this.analyser = null;
    this.data = null;
  }
}
