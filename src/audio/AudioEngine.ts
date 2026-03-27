import * as Tone from "tone";

/**
 * AudioEngine — Master audio controller.
 * Manages Tone.js context, consent, master volume.
 * Framework-agnostic: no React imports.
 */
export class AudioEngine {
  private isStarted: boolean = false;
  private masterGain: Tone.Gain;
  private reverb: Tone.Reverb;

  constructor() {
    this.masterGain = new Tone.Gain(0.6).toDestination();
    this.reverb = new Tone.Reverb({ decay: 4, wet: 0.3 }).connect(this.masterGain);
  }

  /** Must be called from a user gesture (click/hover) */
  async start(): Promise<void> {
    if (this.isStarted) return;
    await Tone.start();
    this.isStarted = true;
    console.log("[VOID] Audio engine started");
  }

  get started(): boolean {
    return this.isStarted;
  }

  get output(): Tone.Gain {
    return this.masterGain;
  }

  get reverbBus(): Tone.Reverb {
    return this.reverb;
  }

  setVolume(value: number): void {
    this.masterGain.gain.rampTo(value, 0.3);
  }

  mute(): void {
    this.masterGain.gain.rampTo(0, 0.3);
  }

  unmute(volume: number = 0.6): void {
    this.masterGain.gain.rampTo(volume, 0.3);
  }

  dispose(): void {
    this.masterGain.dispose();
    this.reverb.dispose();
    this.isStarted = false;
  }
}

/** Singleton */
let instance: AudioEngine | null = null;

export function getAudioEngine(): AudioEngine {
  if (!instance) {
    instance = new AudioEngine();
  }
  return instance;
}
