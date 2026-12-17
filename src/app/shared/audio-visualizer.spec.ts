import { AudioVisualizer } from './audio-visualizer';

class FakeAnalyser {
  fftSize = 0;
  smoothingTimeConstant = 0;
  frequencyBinCount = 64;
  connect = vi.fn();
  getFloatFrequencyData = vi.fn((data: Float32Array) => data.fill(0));
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  state: AudioContextState = 'suspended';
  destination = {};
  analyser = new FakeAnalyser();
  sources: {
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  resume = vi.fn(() => Promise.resolve());
  close = vi.fn(() => Promise.resolve());

  constructor() {
    FakeAudioContext.instances.push(this);
  }

  createAnalyser() {
    return this.analyser;
  }

  createMediaElementSource() {
    const source = { connect: vi.fn(), disconnect: vi.fn() };
    this.sources.push(source);
    return source;
  }
}

describe('AudioVisualizer', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeAudioContext.instances = [];
  });

  it('does nothing when Web Audio is unavailable', () => {
    const visualizer = new AudioVisualizer();
    const bar = document.createElement('span');

    expect(AudioVisualizer.isSupported()).toBe('AudioContext' in window);
    expect(() => {
      visualizer.attach(document.createElement('audio'));
      visualizer.start([bar]);
      visualizer.stop();
      visualizer.dispose();
    }).not.toThrow();
  });

  describe('with Web Audio', () => {
    let frames: FrameRequestCallback[];

    beforeEach(() => {
      frames = [];
      vi.stubGlobal('AudioContext', FakeAudioContext);
      vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
        frames.push(cb);
        return frames.length;
      });
      vi.stubGlobal('cancelAnimationFrame', vi.fn());
    });

    it('routes an element through the analyser once and resumes the context', () => {
      const visualizer = new AudioVisualizer();
      const audio = document.createElement('audio');

      visualizer.attach(audio);
      visualizer.attach(audio);

      const [context] = FakeAudioContext.instances;
      expect(FakeAudioContext.instances).toHaveLength(1);
      expect(context.sources).toHaveLength(1);
      expect(context.sources[0].connect).toHaveBeenCalledWith(context.analyser);
      expect(context.analyser.connect).toHaveBeenCalledWith(
        context.destination,
      );
      expect(context.resume).toHaveBeenCalled();
    });

    it('disconnects the previous element when a new one is attached', () => {
      const visualizer = new AudioVisualizer();

      visualizer.attach(document.createElement('audio'));
      visualizer.attach(document.createElement('audio'));

      const [context] = FakeAudioContext.instances;
      expect(context.sources).toHaveLength(2);
      expect(context.sources[0].disconnect).toHaveBeenCalled();
    });

    it('sets each bar level on every frame and resets on stop', () => {
      const visualizer = new AudioVisualizer();
      const bars = [
        document.createElement('span'),
        document.createElement('span'),
      ];

      visualizer.attach(document.createElement('audio'));
      visualizer.start(bars);
      frames.shift()!(0);

      bars.forEach((bar) =>
        expect(bar.style.getPropertyValue('--level')).toBe('1.000'),
      );

      visualizer.stop();

      expect(cancelAnimationFrame).toHaveBeenCalled();
      bars.forEach((bar) =>
        expect(bar.style.getPropertyValue('--level')).toBe('0'),
      );
    });

    it('closes the audio context on dispose', () => {
      const visualizer = new AudioVisualizer();
      visualizer.attach(document.createElement('audio'));

      visualizer.dispose();

      expect(FakeAudioContext.instances[0].close).toHaveBeenCalled();
    });
  });
});
