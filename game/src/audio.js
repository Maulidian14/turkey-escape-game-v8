// Synthesised sound: every effect is built from WebAudio oscillators and
// noise, so the game ships no audio files and loads nothing over the
// network. The context is created on the first user gesture (a key press
// or click), which is also when browsers allow sound to start.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Call from any user gesture; safe to call repeatedly.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
    } catch {
      this.ctx = null;
    }
  }

  _tone(freq, dur, type, vol, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise(dur, vol, filterFreq, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  // The turkey's gobble: three quick descending clucks.
  gobble() {
    this._tone(420, 0.09, 'square', 0.16, 260);
    this._tone(380, 0.09, 'square', 0.16, 240, 0.1);
    this._tone(340, 0.12, 'square', 0.18, 200, 0.2);
  }

  // A light hop blip.
  jump() {
    this._tone(280, 0.16, 'sine', 0.2, 620);
  }

  // A corn pickup: a bright two-note chirp.
  corn() {
    this._tone(880, 0.07, 'triangle', 0.2);
    this._tone(1320, 0.1, 'triangle', 0.18, null, 0.07);
  }

  // Hitting an obstacle or a knife: a thud plus a squawk.
  hit() {
    this._noise(0.18, 0.35, 900);
    this._tone(300, 0.2, 'sawtooth', 0.2, 90);
  }

  // Rustling into a haystack to hide.
  hide() {
    this._noise(0.25, 0.18, 2400);
  }

  // The farmer spots the turkey: a sharp warning sting.
  spotted() {
    this._tone(196, 0.14, 'square', 0.2, 196);
    this._tone(147, 0.2, 'square', 0.22, 147, 0.14);
  }

  // A thrown knife whistling past.
  whoosh() {
    this._noise(0.22, 0.14, 3200);
  }

  // Caught for dinner: a short descending sad phrase.
  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this._tone(f, 0.28, 'triangle', 0.22, null, i * 0.24));
  }

  // Escaped: a rising fanfare arpeggio.
  fanfare() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => this._tone(f, 0.22, 'triangle', 0.22, null, i * 0.11));
    this._tone(1047, 0.5, 'sine', 0.14, null, 0.55);
  }

  // Stage change: a warm two-note chime.
  stageUp() {
    this._tone(660, 0.12, 'triangle', 0.18);
    this._tone(880, 0.18, 'triangle', 0.18, null, 0.12);
  }
}
