// Procedural sound only: short WebAudio chimes, no audio files, nothing fetched.
// The context is created on the first user gesture (browsers require that); shot
// scenes never start audio, so screenshots stay silent.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, startIn, dur, type = 'sine', gain = 0.12) {
    const ctx = ensure();
    if (!ctx || muted) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + startIn;
      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** Called from the first pointer/key gesture so later chimes are allowed. */
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0, 0.09, 'triangle', 0.08);
    },
    pickup() {
      tone(523, 0, 0.14, 'sine', 0.12);
      tone(784, 0.08, 0.18, 'sine', 0.12);
    },
    unlockDoor() {
      tone(392, 0, 0.16, 'triangle', 0.12);
      tone(523, 0.1, 0.16, 'triangle', 0.12);
      tone(659, 0.2, 0.26, 'triangle', 0.12);
    },
    error() {
      tone(220, 0, 0.16, 'sawtooth', 0.05);
      tone(185, 0.1, 0.2, 'sawtooth', 0.05);
    },
    pet() {
      tone(880, 0, 0.1, 'sine', 0.07);
      tone(1174, 0.09, 0.16, 'sine', 0.07);
    },
    bake() {
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.09, 0.22, 'sine', 0.12));
    },
    win() {
      [523, 659, 784, 1046, 1318].forEach((freq, i) => tone(freq, i * 0.12, 0.35, 'triangle', 0.12));
    },
  };
}
