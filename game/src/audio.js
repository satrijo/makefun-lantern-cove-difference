// Procedural WebAudio synthesizer for gentle, offline tactile sound effects.

let ctx = null;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq, startOffset, duration, type = 'sine', gainPeak = 0.09, slideTo = null) {
  const audio = ensureContext();
  if (!audio) return;
  const now = audio.currentTime + startOffset;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function createAudio(state) {
  return {
    playFound(foundCount = 1) {
      if (state.muted) return;
      const base = 523.25 * Math.pow(1.06, Math.min(foundCount, 8)); // C5 upward
      playTone(base, 0, 0.14, 'triangle', 0.1);
      playTone(base * 1.25, 0.07, 0.22, 'sine', 0.1);
    },
    playMiss() {
      if (state.muted) return;
      playTone(195, 0, 0.16, 'sawtooth', 0.06, 125);
    },
    playHint() {
      if (state.muted) return;
      playTone(659.25, 0, 0.15, 'sine', 0.07);
      playTone(880, 0.09, 0.22, 'sine', 0.07);
    },
    playWin() {
      if (state.muted) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => playTone(n, idx * 0.09, 0.28, 'triangle', 0.1));
    },
    playClick() {
      if (state.muted) return;
      playTone(440, 0, 0.06, 'sine', 0.045);
    },
  };
}
