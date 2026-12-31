// The recorded sounds: the house music, the doors and the closet. The files are in `public/sounds`, listed in `assets.ts`.
// Every call quietly does nothing where the browser has no sound or has not yet allowed it.
import { closetCloseSound, closetOpenSound, doorSound, houseMusic } from "./assets";

/** How loud each sound plays, 0 to 1. */
export const MUSIC_VOLUME = 0.35;
export const DOOR_VOLUME = 0.7;
export const CLOSET_VOLUME = 0.7;
/** How long the music takes to fade in or out. */
export const MUSIC_FADE_MS = 600;

let music: HTMLAudioElement | null = null;
let wanted = false;
let fade: ReturnType<typeof setInterval> | null = null;
let doorPlays = 0;
const closetPlays = { open: 0, close: 0 };

function start(): void {
  if (!music || !wanted || document.hidden) return;
  // Browsers refuse sound before the first click or key press: try again on the next one.
  music.play().catch(() => {
    const retry = () => start();
    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });
  });
}

function fadeTo(target: number): void {
  if (!music) return;
  if (fade) clearInterval(fade);
  const el = music;
  const step = MUSIC_VOLUME / (MUSIC_FADE_MS / 30);
  fade = setInterval(() => {
    const next =
      target > el.volume ? Math.min(target, el.volume + step) : Math.max(target, el.volume - step);
    el.volume = next;
    if (next !== target) return;
    if (fade) clearInterval(fade);
    fade = null;
    if (target === 0) el.pause();
  }, 30);
}

function onVisibility(): void {
  if (!music) return;
  if (document.hidden) music.pause();
  else start();
}

/** Turn the house music on or off; it fades, loops, and goes on from where it stopped. */
export function setHouseMusic(on: boolean): void {
  if (on === wanted) return;
  wanted = on;
  try {
    if (on && !music) {
      music = new Audio(houseMusic.url);
      music.loop = true;
      music.volume = 0;
      document.addEventListener("visibilitychange", onVisibility);
    }
    if (on) start();
    fadeTo(on ? MUSIC_VOLUME : 0);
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
  try {
    const el = new Audio(url);
    el.volume = volume;
    void el.play().catch(() => {});
  } catch {
    // No sound on this device.
  }
}

/** For checks of the running game: what is playing now. */
export function soundState(): {
  musicWanted: boolean;
  musicPlaying: boolean;
  musicVolume: number;
  doorPlays: number;
  closetPlays: { open: number; close: number };
} {
  return {
    musicWanted: wanted,
    musicPlaying: music !== null && !music.paused,
    musicVolume: music?.volume ?? 0,
    doorPlays,
    closetPlays: { ...closetPlays },
  };
}
