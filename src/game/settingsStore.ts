import { CONTROLS_KEY, parseControls, type ControlScheme } from "./sim/controls";
import { SFX_KEY, parseSfx, sfxText } from "./sim/sound";
import { LOOK_KEYS, parseLook, type LookKind } from "./sim/look";

// The player's settings, kept in localStorage. Storage can be switched off, so each call may quietly do nothing.

export function readControls(): ControlScheme {
  try {
    return parseControls(window.localStorage.getItem(CONTROLS_KEY));
  } catch {
    return parseControls(null);
  }
}

export function writeControls(scheme: ControlScheme): void {
  try {
    window.localStorage.setItem(CONTROLS_KEY, scheme);
  } catch {
    // the choice then lasts until the page is closed
  }
}

export function readSfx(): boolean {
  try {
    return parseSfx(window.localStorage.getItem(SFX_KEY));
  } catch {
    return parseSfx(null);
  }
}

export function writeSfx(on: boolean): void {
  try {
    window.localStorage.setItem(SFX_KEY, sfxText(on));
  } catch {
    // the choice then lasts until the page is closed
  }
}

// Look sensitivity is read on every drag, so it is kept in memory after the first read.
const look: Partial<Record<LookKind, number>> = {};

export function readLook(kind: LookKind): number {
  const known = look[kind];
  if (known !== undefined) return known;
  let level: number;
  try {
    level = parseLook(window.localStorage.getItem(LOOK_KEYS[kind]));
  } catch {
    level = parseLook(null);
  }
  look[kind] = level;
  return level;
}

export function writeLook(kind: LookKind, level: number): void {
  look[kind] = level;
  try {
    window.localStorage.setItem(LOOK_KEYS[kind], String(level));
  } catch {
    // the choice then lasts until the page is closed
  }
}
