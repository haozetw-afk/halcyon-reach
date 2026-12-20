// Halcyon Reach sound: synthesized engine, wind, ring chimes, radio blips and
// a soft harbour-piano motif. No audio files; everything is WebAudio oscillators.

export class FlightAudio {
  constructor() {
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.windGain = null;
    this.muted = false;
  }

  ensureStarted() {
    if (this.ctx || typeof window === "undefined" || !window.AudioContext) return;
    try {
      this.ctx = new window.AudioContext();
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = "sawtooth";
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 420;
      this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
      this.engineOsc.connect(filter).connect(this.engineGain).connect(this.ctx.destination);
      this.engineOsc.start();
      const noise = this.ctx.createBufferSource();
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buffer; noise.loop = true;
      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = "bandpass"; windFilter.frequency.value = 900;
      this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0;
      noise.connect(windFilter).connect(this.windGain).connect(this.ctx.destination);
      noise.start();
    } catch { this.ctx = null; }
  }

  updateEngine(throttle, speedKt, engineOn) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(52 + throttle * 96, t, 0.08);
    this.engineGain.gain.setTargetAtTime(engineOn ? 0.018 + throttle * 0.05 : 0, t, 0.1);
    this.windGain.gain.setTargetAtTime(Math.min(0.06, speedKt / 4200), t, 0.15);
  }

  tone(freq, seconds, type = "sine", volume = 0.08, delay = 0) {
    if (!this.ctx || this.muted) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(start); osc.stop(start + seconds + 0.05);
  }

  ringChime(combo) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 12));
    this.tone(base, 0.34, "sine", 0.09);
    this.tone(base * 1.5, 0.42, "sine", 0.06, 0.07);
  }

  radioBlip() { this.tone(1240, 0.09, "square", 0.025); this.tone(940, 0.11, "square", 0.025, 0.12); }
  stallWarning() { this.tone(880, 0.16, "triangle", 0.07); }
  touchdown(grade) {
    const notes = grade.includes("GREASED") ? [523, 659, 784, 1046] : [392, 523, 659];
    notes.forEach((freq, i) => this.tone(freq, 0.5, "triangle", 0.08, i * 0.13));
  }
  uiClick() { this.tone(740, 0.07, "sine", 0.04); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
