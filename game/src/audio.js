// Gobble Dash — every sound is synthesized with WebAudio. No audio files,
// no network: oscillators, noise buffers and envelopes drawn from scratch.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.muted = false;
    this.musicStep = 0;
  }

  // Must be called from a user gesture at least once.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  _tone({ freq = 440, freqEnd = null, type = 'sine', dur = 0.15, vol = 0.25, delay = 0, attack = 0.005 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise({ dur = 0.2, vol = 0.2, delay = 0, lowpass = 1200 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // The turkey's own voice: a quick gobble-gobble.
  gobble() {
    this._tone({ freq: 320, freqEnd: 180, type: 'sawtooth', dur: 0.09, vol: 0.16 });
    this._tone({ freq: 300, freqEnd: 170, type: 'sawtooth', dur: 0.09, vol: 0.16, delay: 0.1 });
    this._tone({ freq: 380, freqEnd: 210, type: 'sawtooth', dur: 0.12, vol: 0.18, delay: 0.2 });
  }

  jump() {
    this._tone({ freq: 280, freqEnd: 640, type: 'triangle', dur: 0.16, vol: 0.2 });
    this._noise({ dur: 0.1, vol: 0.08, lowpass: 2400 });
  }

  doubleJump() {
    this._tone({ freq: 420, freqEnd: 920, type: 'triangle', dur: 0.14, vol: 0.18 });
  }

  slide() {
    this._noise({ dur: 0.22, vol: 0.14, lowpass: 900 });
  }

  pickup() {
    this._tone({ freq: 880, type: 'sine', dur: 0.08, vol: 0.2 });
    this._tone({ freq: 1318, type: 'sine', dur: 0.12, vol: 0.2, delay: 0.07 });
  }

  goldenFeather() {
    [523, 659, 784, 1046].forEach((f, i) =>
      this._tone({ freq: f, type: 'sine', dur: 0.16, vol: 0.2, delay: i * 0.07 }));
  }

  hit() {
    this._noise({ dur: 0.25, vol: 0.3, lowpass: 700 });
    this._tone({ freq: 160, freqEnd: 60, type: 'square', dur: 0.25, vol: 0.22 });
  }

  knifeWhoosh() {
    this._noise({ dur: 0.18, vol: 0.12, lowpass: 3200 });
  }

  caught() {
    this._tone({ freq: 392, freqEnd: 90, type: 'sawtooth', dur: 0.7, vol: 0.25 });
    this._noise({ dur: 0.5, vol: 0.2, lowpass: 500 });
    this._tone({ freq: 220, freqEnd: 55, type: 'triangle', dur: 0.8, vol: 0.2, delay: 0.15 });
  }

  escaped() {
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) =>
      this._tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.22, delay: i * 0.09 }));
    this._noise({ dur: 0.4, vol: 0.06, lowpass: 5000, delay: 0.2 });
  }

  stageUp() {
    this._tone({ freq: 440, type: 'triangle', dur: 0.1, vol: 0.18 });
    this._tone({ freq: 587, type: 'triangle', dur: 0.14, vol: 0.18, delay: 0.09 });
  }

  // A cheerful autumn jig: plucky square-wave melody over a soft bass.
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const melody = [392, 494, 587, 494, 440, 494, 587, 659, 587, 494, 440, 392, 330, 392, 440, 0];
    const bass = [131, 131, 196, 165, 131, 131, 196, 220, 196, 165, 131, 98, 110, 131, 147, 0];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.musicStep % 16;
      const m = melody[i];
      const b = bass[i];
      if (m) this._tone({ freq: m, type: 'square', dur: 0.16, vol: 0.045 });
      if (b) this._tone({ freq: b, type: 'triangle', dur: 0.2, vol: 0.09 });
      this.musicStep++;
    }, 190);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
