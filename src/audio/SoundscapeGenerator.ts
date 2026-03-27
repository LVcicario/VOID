import * as Tone from "tone";
import type { AudioEngine } from "./AudioEngine";

export interface ZoneProfile {
  name: string;
  /** Base note (e.g., "C2", "E3") */
  baseNote: string;
  /** Scale notes for generative melodies */
  scale: string[];
  /** Tempo feel — lower = slower, more ambient */
  density: number;
  /** Reverb wet amount 0-1 */
  reverbMix: number;
  /** Filter cutoff Hz */
  filterCutoff: number;
}

/** Preset zone profiles for ARCANE */
export const ARCANE_PROFILES: Record<string, ZoneProfile> = {
  "crystalline-high": {
    name: "Nord — Cristallin",
    baseNote: "E4",
    scale: ["E4", "G#4", "B4", "D5", "F#5"],
    density: 0.3,
    reverbMix: 0.6,
    filterCutoff: 4000,
  },
  "resonant-mid": {
    name: "Eclat — Resonant",
    baseNote: "C3",
    scale: ["C3", "Eb3", "G3", "Bb3", "D4"],
    density: 0.5,
    reverbMix: 0.4,
    filterCutoff: 2000,
  },
  "deep-drone": {
    name: "Abime — Drone",
    baseNote: "C2",
    scale: ["C2", "G2", "C3"],
    density: 0.1,
    reverbMix: 0.8,
    filterCutoff: 800,
  },
};

/**
 * SoundscapeGenerator — Procedural ambient composition.
 * Generates evolving, non-repetitive audio based on zone profiles.
 */
export class SoundscapeGenerator {
  private engine: AudioEngine;
  private synth: Tone.PolySynth | null = null;
  private pad: Tone.FMSynth | null = null;
  private filter: Tone.Filter;
  private currentProfile: ZoneProfile | null = null;
  private generatorLoop: Tone.Loop | null = null;
  private padLoop: Tone.Loop | null = null;
  private isPlaying: boolean = false;

  constructor(engine: AudioEngine) {
    this.engine = engine;
    this.filter = new Tone.Filter(2000, "lowpass").connect(engine.reverbBus);
  }

  /** Start generating the soundscape for a zone profile */
  play(profileKey: string): void {
    const profile = ARCANE_PROFILES[profileKey];
    if (!profile || !this.engine.started) return;

    this.stop();
    this.currentProfile = profile;

    // Filter
    this.filter.frequency.rampTo(profile.filterCutoff, 2);

    // Crystal/bell synth — sparse generative notes
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sine" },
      envelope: { attack: 0.8, decay: 2, sustain: 0.1, release: 3 },
      volume: -18,
    }).connect(this.filter);

    // Pad — continuous drone
    this.pad = new Tone.FMSynth({
      harmonicity: 1.5,
      modulationIndex: 2,
      oscillator: { type: "sine" },
      envelope: { attack: 4, decay: 0, sustain: 1, release: 4 },
      modulation: { type: "triangle" },
      modulationEnvelope: { attack: 2, decay: 0, sustain: 1, release: 3 },
      volume: -22,
    }).connect(this.filter);

    // Start pad drone
    this.pad.triggerAttack(profile.baseNote);

    // Generative note loop
    this.generatorLoop = new Tone.Loop((time) => {
      if (!this.synth || !this.currentProfile) return;

      // Random chance to play a note based on density
      if (Math.random() > this.currentProfile.density) return;

      const scale = this.currentProfile.scale;
      const note = scale[Math.floor(Math.random() * scale.length)]!;
      const duration = 1 + Math.random() * 3;

      this.synth.triggerAttackRelease(note, duration, time);
    }, "2n").start(0);

    // Occasional pad shift
    this.padLoop = new Tone.Loop((time) => {
      if (!this.pad || !this.currentProfile) return;
      const scale = this.currentProfile.scale;
      const note = scale[Math.floor(Math.random() * Math.min(3, scale.length))]!;
      this.pad.triggerAttackRelease(note, 8, time);
    }, "4m").start(0);

    Tone.getTransport().start();
    this.isPlaying = true;
  }

  /** Crossfade to a different zone profile */
  crossfadeTo(profileKey: string, duration: number = 2): void {
    const profile = ARCANE_PROFILES[profileKey];
    if (!profile || !this.engine.started) return;

    // Fade filter to new cutoff
    this.filter.frequency.rampTo(profile.filterCutoff, duration);

    // Update the current profile — the loops will pick up the new notes
    this.currentProfile = profile;

    // Shift pad to new base note
    if (this.pad) {
      this.pad.triggerRelease();
      setTimeout(() => {
        this.pad?.triggerAttack(profile.baseNote);
      }, duration * 500);
    }
  }

  stop(): void {
    if (this.generatorLoop) {
      this.generatorLoop.stop();
      this.generatorLoop.dispose();
      this.generatorLoop = null;
    }
    if (this.padLoop) {
      this.padLoop.stop();
      this.padLoop.dispose();
      this.padLoop = null;
    }
    if (this.synth) {
      this.synth.releaseAll();
      this.synth.dispose();
      this.synth = null;
    }
    if (this.pad) {
      this.pad.triggerRelease();
      this.pad.dispose();
      this.pad = null;
    }
    this.isPlaying = false;
  }

  get playing(): boolean {
    return this.isPlaying;
  }

  dispose(): void {
    this.stop();
    this.filter.dispose();
  }
}
