/** Where a drag that turns the camera comes from: a mouse (or trackpad, pen), or a finger. */
export type LookKind = "mouse" | "touch";

/** Radians the camera turns per pixel dragged at the middle setting. */
export const LOOK_BASE = 0.005;
/** The sensitivity setting is a whole number from 1 (slowest) to 10 (fastest); 5 is the speed the game started with. */
export const LOOK_MIN = 1;
export const LOOK_MAX = 10;
export const DEFAULT_LOOK = 5;

/** Where each choice is kept in the browser's localStorage. */
export const LOOK_KEYS: Record<LookKind, string> = {
  mouse: "elise-quest:look-mouse",
  touch: "elise-quest:look-touch",
};

/** Stored text as a setting; anything that is not a whole number from 1 to 10 gives the default. */
export function parseLook(text: string | null): number {
  const n = Number(text);
  return text !== null && Number.isInteger(n) && n >= LOOK_MIN && n <= LOOK_MAX ? n : DEFAULT_LOOK;
}

/** Radians per pixel dragged for a setting: each step adds a fifth of the starting speed. */
export function lookRate(level: number): number {
  return (LOOK_BASE * level) / DEFAULT_LOOK;
}

/** Which kind of drag a pointer event is. */
export function lookKind(pointerType: string): LookKind {
  return pointerType === "touch" ? "touch" : "mouse";
}
