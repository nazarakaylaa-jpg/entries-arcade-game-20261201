// All sound is synthesised with WebAudio: no audio files, nothing fetched.
// A tiny step sequencer plays a bass pulse under the game; every game event
// gets its own short oscillator/noise voice.
export class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.bassNotes = [55, 55, 65.41, 49, 55, 55, 82.41, 73.42];
  }

  ensureContext() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
    this.startMusicLoop();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.context || this.muted) return;
      const note = this.bassNotes[this.musicStep % this.bassNotes.length];
      this.musicStep += 1;
      this.playTone(note, 0.22, 'triangle', 0.5, 0);
      if (this.musicStep % 2 === 0) this.playTone(note * 2, 0.1, 'square', 0.12, 0.02);
    }, 240);
  }

  playTone(freq, duration, type, volume, delay) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + (delay || 0);
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  playNoise(duration, volume, lowpassFreq) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime;
    const length = Math.floor(this.context.sampleRate * duration);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpassFreq || 1200;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  // Higher combo, higher pickup pitch: the chain is audible.
  playPickup(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 12));
    this.playTone(base, 0.12, 'sine', 0.35, 0);
    this.playTone(base * 1.5, 0.1, 'sine', 0.2, 0.03);
  }

  playDangerBonus() {
    this.playTone(880, 0.1, 'square', 0.18, 0);
    this.playTone(1318, 0.16, 'square', 0.18, 0.07);
  }

  playDash() {
    this.playNoise(0.18, 0.3, 2400);
    this.playTone(220, 0.14, 'sawtooth', 0.12, 0);
  }

  playExplosion() {
    this.playNoise(0.5, 0.5, 900);
    this.playTone(90, 0.4, 'sine', 0.5, 0);
  }

  playHit() {
    this.playNoise(0.3, 0.45, 700);
    this.playTone(140, 0.3, 'sawtooth', 0.3, 0);
  }

  playPowerup() {
    [523, 659, 784, 1046].forEach((freq, i) => this.playTone(freq, 0.12, 'triangle', 0.25, i * 0.06));
  }

  playWaveClear() {
    [392, 523, 659, 784].forEach((freq, i) => this.playTone(freq, 0.18, 'triangle', 0.28, i * 0.09));
  }

  playGameOver() {
    [392, 330, 262, 196].forEach((freq, i) => this.playTone(freq, 0.3, 'triangle', 0.3, i * 0.16));
  }
}
