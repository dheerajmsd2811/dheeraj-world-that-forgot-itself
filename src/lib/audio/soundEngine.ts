/**
 * Procedural Web Audio Engine covering all 9 chapters — zero external MP3 dependencies.
 */
export type SoundMode =
  | "silence"
  | "room"
  | "reflection"
  | "creation"
  | "timeline"
  | "knowledge"
  | "silent"
  | "silentRestored"
  | "memory"
  | "observer"
  | "reconstruction";

const CHORD_VOICINGS: Record<SoundMode, number[]> = {
  silence: [146.83, 220, 261.63, 329.63, 349.23],
  room: [110, 164.81, 220, 261.63, 329.63],
  reflection: [146.83, 220.0, 261.63, 329.63, 349.23],
  creation: [130.81, 196.0, 246.94, 293.66, 392.0],
  timeline: [110.0, 164.81, 196.0, 246.94, 329.63],
  knowledge: [164.81, 246.94, 293.66, 369.99, 493.88],
  silent: [110.0, 164.81, 220.0, 261.63, 329.63],
  silentRestored: [174.61, 220.0, 261.63, 329.63, 392.0],
  memory: [123.47, 185.0, 220.0, 293.66, 369.99],
  observer: [98.0, 146.83, 196.0, 233.08, 293.66],
  reconstruction: [146.83, 220.0, 277.18, 329.63, 440.0],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private roomDroneGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private clockTimer: number | null = null;
  private clockIntervalMs = 1150;
  private clockActive = false;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private volume = 0.55;
  private unlocked = false;
  private mode: SoundMode = "silence";

  unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.85;
      this.ambientGain.connect(this.masterGain);
      this.buildNoiseBuffer();
      this.buildRoomBeds();
      this.buildPad();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    this.unlocked = true;
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.02) * 0.65;
    }
    this.noiseBuffer = buffer;
  }

  private buildRoomBeds(): void {
    if (!this.ctx || !this.ambientGain) return;
    this.roomDroneGain = this.ctx.createGain();
    this.roomDroneGain.gain.value = 0;
    this.roomDroneGain.connect(this.ambientGain);
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 180;
    droneFilter.connect(this.roomDroneGain);
    [55, 82.41, 110.2].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      const g = this.ctx!.createGain();
      g.gain.value = idx === 0 ? 0.22 : 0.055;
      osc.connect(g);
      g.connect(droneFilter);
      osc.start();
    });
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    this.windGain.connect(this.ambientGain);
    if (this.noiseBuffer) {
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 340;
      bp.Q.value = 1.6;
      windSrc.connect(bp);
      bp.connect(this.windGain);
      windSrc.start();
    }
  }

  private buildPad(): void {
    if (!this.ctx || !this.ambientGain) return;
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 980;
    filter.connect(this.padGain);
    this.padGain.connect(this.ambientGain);
    this.padOscs = CHORD_VOICINGS.reflection.map((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      osc.detune.value = (i - 2) * 3.0;
      const g = this.ctx!.createGain();
      g.gain.value = i === 0 ? 0.095 : 0.04;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });
  }

  setMode(mode: SoundMode | "restored"): void {
    const resolved: SoundMode = mode === "restored" ? "reconstruction" : mode;
    this.mode = resolved;
    if (!this.ctx || !this.unlocked) return;
    const t = this.ctx.currentTime;
    if (!this.roomDroneGain || !this.windGain || !this.padGain) return;

    if (resolved === "silence") {
      this.roomDroneGain.gain.setTargetAtTime(0, t, 0.7);
      this.windGain.gain.setTargetAtTime(0, t, 0.7);
      this.padGain.gain.setTargetAtTime(0, t, 0.7);
      this.stopClockTicks();
      return;
    }
    if (resolved === "silent") {
      this.roomDroneGain.gain.setTargetAtTime(0.05, t, 1.2);
      this.windGain.gain.setTargetAtTime(0.02, t, 1.2);
      this.padGain.gain.setTargetAtTime(0.03, t, 1.2);
      this.stopClockTicks();
      return;
    }
    const chord = CHORD_VOICINGS[resolved];
    this.padOscs.forEach((osc, i) => osc.frequency.setTargetAtTime(chord[i] ?? 220, t, 2.0));
    if (resolved === "room") {
      this.roomDroneGain.gain.setTargetAtTime(0.65, t, 1.2);
      this.windGain.gain.setTargetAtTime(0.14, t, 1.2);
      this.padGain.gain.setTargetAtTime(0, t, 0.9);
      this.setClockSpeed(1150);
      this.startClockTicks();
    } else if (resolved === "timeline") {
      this.roomDroneGain.gain.setTargetAtTime(0.32, t, 1.2);
      this.windGain.gain.setTargetAtTime(0.07, t, 1.2);
      this.padGain.gain.setTargetAtTime(0.45, t, 1.2);
      this.setClockSpeed(820);
      this.startClockTicks();
    } else {
      this.roomDroneGain.gain.setTargetAtTime(resolved === "observer" ? 0.55 : 0.16, t, 1.5);
      this.windGain.gain.setTargetAtTime(resolved === "creation" ? 0.19 : 0.08, t, 1.5);
      this.padGain.gain.setTargetAtTime(
        resolved === "reconstruction" || resolved === "silentRestored" ? 0.85 : 0.58,
        t,
        1.5
      );
      this.stopClockTicks();
    }
  }

  setClockSpeed(intervalMs: number): void {
    this.clockIntervalMs = Math.max(260, intervalMs);
    if (this.clockActive) {
      this.stopClockTicks();
      this.startClockTicks();
    }
  }

  private startClockTicks(): void {
    if (this.clockActive || typeof window === "undefined") return;
    this.clockActive = true;
    const tick = () => {
      if (!this.clockActive || !this.ctx || !this.masterGain || this.muted) return;
      if (this.mode !== "room" && this.mode !== "timeline") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(this.mode === "timeline" ? 940 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(this.mode === "timeline" ? 540 : 1480, now + 0.032);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.042, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.07);
    };
    this.clockTimer = window.setInterval(tick, this.clockIntervalMs);
  }

  private stopClockTicks(): void {
    this.clockActive = false;
    if (this.clockTimer !== null) {
      window.clearInterval(this.clockTimer);
      this.clockTimer = null;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.12);
    }
  }

  setVolume(vol: number): void {
    this.volume = Math.min(1, Math.max(0, vol));
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  playAwaken(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 1.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 2.7);
    this.setMode("room");
  }

  playAnomalyShatter(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(110, t);
    sub.frequency.exponentialRampToValueAtTime(29, t + 1.3);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(0.3, t);
    subG.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    sub.connect(subG);
    subG.connect(this.masterGain);
    sub.start(t);
    sub.stop(t + 1.5);
    [1380, 1790, 2240, 2810].forEach((f, idx) => {
      const o = this.ctx!.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = this.ctx!.createGain();
      const d = idx * 0.055;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.032, t + d + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(t + d);
      o.stop(t + d + 0.65);
    });
  }

  playObserverSignal(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    carrier.type = "sawtooth";
    carrier.frequency.setValueAtTime(420, t);
    carrier.frequency.linearRampToValueAtTime(260, t + 0.55);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 980;
    bp.Q.value = 4.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    carrier.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    carrier.start(t);
    carrier.stop(t + 0.9);
  }

  playDoorOpen(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(340, t + 1.5);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(t);
    o.stop(t + 2.1);
  }

  playTransitionWhoosh(): void {
    if (!this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(220, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 1.1);
    bp.frequency.exponentialRampToValueAtTime(420, t + 2.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(t);
    src.stop(t + 2.6);
  }

  playMirrorChime(pitchMult = 1): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const base = 587.33 * pitchMult;
    [1, 1.5, 2.01].forEach((m, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = "sine";
      osc.frequency.value = base * m;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.068 / (idx + 1), t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3 / (idx * 0.4 + 1));
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.4);
    });
  }

  playCoreAssemble(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    [293.66, 369.99, 440, 554.37, 587.33, 739.99, 880].forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx < 2 ? "triangle" : "sine";
      osc.frequency.value = f;
      const g = this.ctx!.createGain();
      const d = idx * 0.12;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.10, t + d + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 2.8);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t + d);
      osc.stop(t + d + 2.9);
    });
  }

  playClickObject(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.08);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  dispose(): void {
    this.stopClockTicks();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();
