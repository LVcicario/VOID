import * as Tone from "tone";
import { getAudioEngine } from "./AudioEngine";

/**
 * UISounds — Micro sound effects for UI interactions.
 * All sounds are procedurally generated (no samples needed).
 * Volume: 3dB max — subtle, never intrusive.
 */

let uiSynth: Tone.Synth | null = null;
let clickSynth: Tone.MembraneSynth | null = null;

function ensureSynths(): void {
  const engine = getAudioEngine();
  if (!engine.started) return;

  if (!uiSynth) {
    uiSynth = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.3 },
      volume: -24,
    }).connect(engine.reverbBus);
  }

  if (!clickSynth) {
    clickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.01,
      octaves: 2,
      envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
      volume: -28,
    }).connect(engine.output);
  }
}

/** Crystal note when selecting a colorway */
export function playColorwaySound(hex: string): void {
  ensureSynths();
  if (!uiSynth) return;

  // Map hex brightness to pitch
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const brightness = (r + g) / 2;
  const note = brightness > 0.5 ? "E5" : "C4";

  uiSynth.triggerAttackRelease(note, 0.2);
}

/** Tick when selecting a size */
export function playSizeSound(): void {
  ensureSynths();
  if (!clickSynth) return;
  clickSynth.triggerAttackRelease("C5", 0.05);
}

/** Rising frequency on product hover */
export function playHoverSound(): void {
  ensureSynths();
  if (!uiSynth) return;
  uiSynth.triggerAttackRelease("G4", 0.15);
}

/** Resonant chord on acquire */
export function playAcquireSound(): void {
  ensureSynths();
  if (!uiSynth) return;

  const now = Tone.now();
  uiSynth.triggerAttackRelease("C4", 0.5, now);
  uiSynth.triggerAttackRelease("E4", 0.5, now + 0.05);
  uiSynth.triggerAttackRelease("G4", 0.5, now + 0.1);
}

/** Confirmation resonance */
export function playConfirmSound(): void {
  ensureSynths();
  if (!uiSynth) return;

  const now = Tone.now();
  uiSynth.triggerAttackRelease("C5", 0.8, now);
  uiSynth.triggerAttackRelease("E5", 0.6, now + 0.15);
}

export function disposeUISounds(): void {
  uiSynth?.dispose();
  clickSynth?.dispose();
  uiSynth = null;
  clickSynth = null;
}
