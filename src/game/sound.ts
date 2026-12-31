// The recorded sounds: the music, the doors and the closet. The files are in `public/sounds`, listed in `assets.ts`.
// Every call quietly does nothing where the browser has no sound or has not yet allowed it.
import { closetCloseSound, closetOpenSound, doorSound, houseMusic, storeMusic } from "./assets";
import { readSfx, writeSfx } from "./settingsStore";
import type { MusicId } from "./sim/sound";

/** How loud each sound plays, 0 to 1. */
export const MUSIC_VOLUME = 0.35;
export const DOOR_VOLUME = 0.7;
export const CLOSET_VOLUME = 0.7;
/** How long the music takes to fade in or out. */
export const MUSIC_FADE_MS = 600;

const MUSIC_FILES: Record<MusicId, string> = { house: houseMusic.url, store: storeMusic.url };
const FADE_STEP_MS = 30;

const tracks: Partial<Record<MusicId, HTMLAudioElement>> = {};
let wanted: MusicId | null = null;
let fade: ReturnType<typeof setInterval> | null = null;
let listening = false;
// The "Keep SFX" choice in Options; read from the browser the first time it is needed.
let on: boolean | null = null;
let doorPlays = 0;
const closetPlays = { open: 0, close: 0 };

/** True while sounds are kept on in Options. */
export function soundsOn(): boolean {
  on ??= readSfx();
  return on;
}

/** Switch every sound on or off, at once, and remember it. The music goes on from where it stopped. */
export function setSoundsOn(value: boolean): void {
  on = value;
  writeSfx(value);
  if (value) start();
  if (Object.keys(tracks).length > 0) fade ??= setInterval(fadeStep, FADE_STEP_MS);
}

function start(): void {
  const el = wanted && tracks[wanted];
  if (!el || document.hidden || !soundsOn()) return;
  // Browsers refuse sound before the first click or key press: try again on the next one.
  el.play().catch(() => {
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
  });
}

// Each step moves every track towards its level: the wanted one up, the others down to silence and a pause.
function fadeStep(): void {
  const step = MUSIC_VOLUME / (MUSIC_FADE_MS / FADE_STEP_MS);
  let moving = false;
  for (const id of Object.keys(tracks) as MusicId[]) {
    const el = tracks[id];
    if (!el) continue;
    const target = id === wanted && soundsOn() ? MUSIC_VOLUME : 0;
    if (el.volume !== target) {
      el.volume =
        target > el.volume
          ? Math.min(target, el.volume + step)
          : Math.max(target, el.volume - step);
      moving = true;
    } else if (target === 0 && !el.paused) el.pause();
  }
  if (!moving && fade) {
    clearInterval(fade);
    fade = null;
  }
}

function onVisibility(): void {
  if (document.hidden) for (const el of Object.values(tracks)) el.pause();
  else start();
}

/** Play this music, or none; tracks fade into each other, loop, and go on from where they stopped. */
export function setMusic(id: MusicId | null): void {
  if (id === wanted) return;
  wanted = id;
  try {
    if (id && !tracks[id]) {
      const el = new Audio(MUSIC_FILES[id]);
      el.loop = true;
      el.volume = 0;
      tracks[id] = el;
    }
    if (!listening) {
      document.addEventListener("visibilitychange", onVisibility);
      listening = true;
    }
    start();
    fade ??= setInterval(fadeStep, FADE_STEP_MS);
  } catch {
    // No sound on this device.
  }
}

/** The door: played once each time one is gone through. */
export function playDoor(): void {
  doorPlays++;
  playOnce(doorSound.url, DOOR_VOLUME);
}

/** The closet doors opening or closing. */
export function playCloset(which: "open" | "close"): void {
  closetPlays[which]++;
  playOnce((which === "open" ? closetOpenSound : closetCloseSound).url, CLOSET_VOLUME);
}

function playOnce(url: string, volume: number): void {
  if (!soundsOn()) return;
  try {
    const el = new Audio(url);
    el.volume = volume;
    void el.play().catch(() => {});
  } catch {
    // No sound on this device.
  }
}

/** For checks of the running game: what is playing now. */
export function soundState() {
  const el = wanted ? tracks[wanted] : undefined;
  return {
    on: soundsOn(),
    music: wanted,
    musicPlaying: el !== undefined && !el.paused,
    musicVolume: el?.volume ?? 0,
    doorPlays,
    closetPlays: { ...closetPlays },
  };
}
