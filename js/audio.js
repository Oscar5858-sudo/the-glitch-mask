/* audio.js — tiny WebAudio synth. No audio files, all sounds generated.
   Muted by default until the player enables sound (autoplay policies). */

const AudioFX = {
  ctx: null,
  muted: true, // user must opt in via the toggle

  ensure() {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch (e) { return false; }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  /** core beep helper */
  tone(freq, dur, type = 'sine', vol = .18, delay = 0, glide = 0) {
    if (this.muted || !this.ensure()) return;
    this.resume();
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glide), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + .05);
  },

  ring() { // incoming call — two soft double-beeps
    if (this.muted) return;
    [0, .9, 1.8].forEach(d => { this.tone(660, .09, 'sine', .14, d); this.tone(660, .09, 'sine', .14, d + .18); });
  },
  connect() { this.tone(392, .1, 'sine', .16, 0, 150); this.tone(523, .16, 'sine', .16, .1); },
  good() { this.tone(880, .12, 'square', .08, 0, 200); this.tone(1320, .18, 'sine', .12, .07); },
  bad() { this.tone(160, .16, 'sawtooth', .1, 0, -60); },
  glitch() { this.tone(70, .18, 'square', .09, 0, 240); this.tone(1200, .06, 'sine', .05, .02); },
  fail() { this.tone(220, .3, 'sawtooth', .12, 0, -140); this.tone(110, .5, 'sine', .1, .18, -40); },
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .22, 'sine', .14, i * .12)); },
  click() { this.tone(440, .04, 'square', .05); }
};
