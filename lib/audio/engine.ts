"use client";

import type { Filter } from "./response";

/*
  The listening bench. Everything is synthesized in the browser, so there is
  no audio file to license or download: a short 84 BPM loop (kick, clap, hats,
  bass, electric-piano chords, a high arpeggio to show off the treble), or
  pink noise, which makes tuning differences easy to hear.

  The music runs through two parallel filter chains, A and B. Each chain
  carries one product's tuning (the same biquads the FR charts are drawn
  from); switching crossfades between them in 60 ms so there's no click.
*/

export type SourceKind = "music" | "noise";
export type Slot = "A" | "B";

export interface EngineState {
  playing: boolean;
  source: SourceKind;
  slot: Slot;
  volume: number;
}

const BPM = 84;
const BEAT = 60 / BPM;
const STEP = BEAT / 4; // sixteenth
const LOOKAHEAD = 0.12;

// Am9 → Fmaj9 → Cmaj7 → Em7, one bar each.
const CHORDS = [
  { bass: 55.0, notes: [220.0, 261.63, 329.63, 392.0, 493.88] },
  { bass: 43.65, notes: [174.61, 220.0, 261.63, 329.63, 392.0] },
  { bass: 65.41, notes: [196.0, 261.63, 329.63, 392.0, 493.88] },
  { bass: 41.2, notes: [164.81, 246.94, 293.66, 392.0, 493.88] },
];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private analyser!: AnalyserNode;
  private bus!: GainNode;
  private chains: Record<Slot, { input: GainNode; output: GainNode; filters: BiquadFilterNode[] }> | null = null;
  private noise!: AudioBuffer;
  private pink: AudioBufferSourceNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private step = 0;
  private raf = 0;
  private timeData = new Float32Array(2048);
  private freqData = new Uint8Array(1024);
  private listeners = new Set<() => void>();
  private tunings: Record<Slot, Filter[]> = { A: [], B: [] };

  state: EngineState = { playing: false, source: "music", slot: "A", volume: 0.6 };
  /** Smoothed 0..1 loudness, updated every animation frame while playing. */
  level = 0;
  bass = 0;

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getState = () => this.state;
  private emit(patch: Partial<EngineState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  private ensure() {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext({ latencyHint: "interactive" });
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.state.volume;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.82;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.ratio.value = 12;
    this.master.connect(limiter).connect(this.analyser).connect(ctx.destination);

    this.bus = ctx.createGain();
    this.chains = { A: this.makeChain("A"), B: this.makeChain("B") };
    this.chains.A.output.gain.value = this.state.slot === "A" ? 1 : 0;
    this.chains.B.output.gain.value = this.state.slot === "B" ? 1 : 0;

    // One second of white noise, reused for hats, claps and (filtered) pink noise.
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  private makeChain(slot: Slot) {
    const ctx = this.ctx!;
    const input = ctx.createGain();
    const output = ctx.createGain();
    this.bus.connect(input);
    const filters = this.buildFilters(this.tunings[slot]);
    let node: AudioNode = input;
    for (const f of filters) node = node.connect(f);
    node.connect(output).connect(this.master);
    return { input, output, filters };
  }

  private buildFilters(tuning: Filter[]) {
    return tuning.map((t) => {
      const f = this.ctx!.createBiquadFilter();
      f.type = t.type;
      f.frequency.value = t.frequency;
      if (t.gain !== undefined) f.gain.value = t.gain;
      if (t.Q !== undefined) f.Q.value = t.Q;
      else if (t.type === "lowpass" || t.type === "highpass") f.Q.value = -3.01;
      return f;
    });
  }

  /** Swap a chain's tuning. Safe to call before the context exists. */
  setTuning(slot: Slot, tuning: Filter[]) {
    this.tunings[slot] = tuning;
    if (!this.ctx || !this.chains) return;
    const chain = this.chains[slot];
    chain.input.disconnect();
    chain.filters.forEach((f) => f.disconnect());
    chain.filters = this.buildFilters(tuning);
    let node: AudioNode = chain.input;
    for (const f of chain.filters) node = node.connect(f);
    node.connect(chain.output);
  }

  setSlot(slot: Slot) {
    if (this.ctx && this.chains) {
      const t = this.ctx.currentTime;
      (["A", "B"] as Slot[]).forEach((s) => {
        const g = this.chains![s].output.gain;
        g.cancelScheduledValues(t);
        g.setTargetAtTime(s === slot ? 1 : 0, t, 0.02);
      });
    }
    this.emit({ slot });
  }

  setVolume(volume: number) {
    if (this.ctx) this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.03);
    this.emit({ volume });
  }

  setSource(source: SourceKind) {
    const wasPlaying = this.state.playing;
    if (wasPlaying) this.stopSources();
    this.emit({ source });
    if (wasPlaying) this.startSources();
  }

  async start() {
    const ctx = this.ensure();
    if (this.state.playing) return;
    // Don't wait on resume(): with no output device it can stay pending. The
    // scheduler simply catches up once the clock runs.
    if (ctx.state === "suspended") void ctx.resume();
    this.startSources();
    this.emit({ playing: true });
    this.meter();
  }

  stop() {
    if (!this.state.playing) return;
    this.stopSources();
    cancelAnimationFrame(this.raf);
    this.level = 0;
    this.bass = 0;
    document.documentElement.style.setProperty("--level", "0");
    this.emit({ playing: false });
  }

  toggle() {
    return this.state.playing ? this.stop() : this.start();
  }

  /** Live spectrum in dB per bin, for the trace. */
  spectrum(out: Float32Array) {
    if (!this.ctx) return null;
    this.analyser.getFloatFrequencyData(out as Float32Array<ArrayBuffer>);
    return this.ctx.sampleRate;
  }

  private startSources() {
    const ctx = this.ctx!;
    if (this.state.source === "noise") {
      // Paul Kellet's pink-noise filter, approximated with a lowpass tilt.
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const tilt = ctx.createBiquadFilter();
      tilt.type = "lowshelf";
      tilt.frequency.value = 800;
      tilt.gain.value = 9;
      const g = ctx.createGain();
      g.gain.value = 0.18;
      src.connect(tilt).connect(g).connect(this.bus);
      src.start();
      this.pink = src;
      return;
    }
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.06;
    this.timer = setInterval(() => this.schedule(), 25);
  }

  private stopSources() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.pink?.stop();
    this.pink = null;
  }

  private meter = () => {
    this.analyser.getFloatTimeDomainData(this.timeData);
    let sum = 0;
    for (let i = 0; i < this.timeData.length; i++) sum += this.timeData[i] * this.timeData[i];
    const rms = Math.sqrt(sum / this.timeData.length);
    const target = Math.min(1, rms * 3.2);
    this.level += (target - this.level) * (target > this.level ? 0.5 : 0.12);
    this.analyser.getByteFrequencyData(this.freqData);
    const binHz = this.ctx!.sampleRate / this.analyser.fftSize;
    let b = 0;
    const top = Math.max(1, Math.floor(140 / binHz));
    for (let i = 1; i <= top; i++) b += this.freqData[i];
    this.bass = b / top / 255;
    document.documentElement.style.setProperty("--level", this.level.toFixed(3));
    this.raf = requestAnimationFrame(this.meter);
  };

  /* ------------------------------------------------------- the loop */

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step = (this.step + 1) % 64;
    }
  }

  private playStep(step: number, t: number) {
    const s = step % 16;
    const chord = CHORDS[Math.floor(step / 16)];
    if (s === 0 || s === 8 || s === 11) this.kick(t);
    if (s === 4 || s === 12) this.clap(t);
    if (s % 2 === 0) this.hat(t, s % 4 === 2 ? 0.22 : 0.1);
    if (s === 0 || s === 6 || s === 10) this.bassNote(chord.bass, t, s === 0 ? BEAT * 1.4 : BEAT * 0.7);
    if (s === 0 || s === 7) this.keys(chord.notes, t, s === 0 ? 0.11 : 0.07);
    if (step % 32 >= 24 && s % 2 === 1) this.sparkle(chord.notes[(s >> 1) % chord.notes.length] * 4, t);
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    this.env(g, t, 0.9, 0.004, 0.42);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.5);
  }

  private noiseHit(t: number, type: BiquadFilterType, freq: number, q: number, peak: number, decay: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, peak, 0.002, decay);
    src.connect(f).connect(g).connect(this.bus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + decay + 0.05);
  }

  private clap(t: number) {
    this.noiseHit(t, "bandpass", 1700, 0.9, 0.35, 0.16);
    this.noiseHit(t + 0.012, "bandpass", 2400, 1.2, 0.18, 0.1);
  }

  private hat(t: number, peak: number) {
    this.noiseHit(t, "highpass", 8500, 0.7, peak, 0.045);
  }

  private bassNote(freq: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = freq;
    const sub = ctx.createOscillator();
    sub.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(180, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.01);
    g.gain.setTargetAtTime(0.0001, t + dur * 0.7, 0.06);
    o.connect(f);
    sub.connect(f);
    f.connect(g).connect(this.bus);
    o.start(t);
    sub.start(t);
    o.stop(t + dur + 0.3);
    sub.stop(t + dur + 0.3);
  }

  private keys(notes: number[], t: number, peak: number) {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.value = peak;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3200;
    out.connect(lp).connect(this.bus);
    notes.forEach((n, i) => {
      // Two-operator FM: a soft electric-piano bell that fades.
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      car.frequency.value = n;
      mod.frequency.value = n * 2;
      modGain.gain.setValueAtTime(n * 1.2, t);
      modGain.gain.exponentialRampToValueAtTime(1, t + 0.8);
      mod.connect(modGain).connect(car.frequency);
      const g = ctx.createGain();
      this.env(g, t + i * 0.008, 0.5, 0.008, 1.8);
      car.connect(g).connect(out);
      car.start(t);
      mod.start(t);
      car.stop(t + 2);
      mod.stop(t + 2);
    });
  }

  private sparkle(freq: number, t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = freq;
    const g = ctx.createGain();
    this.env(g, t, 0.05, 0.004, 0.35);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.4);
  }
}

let engine: AudioEngine | null = null;
export function getEngine() {
  if (!engine) engine = new AudioEngine();
  return engine;
}
export type { AudioEngine };
