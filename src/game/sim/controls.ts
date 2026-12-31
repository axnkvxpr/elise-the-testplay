/** Which keys walk her: W A S D, or the arrow keys. Picked in Options on the title screen. */
export const CONTROL_SCHEMES = [
  { id: "wasd", name: "W A S D" },
  { id: "arrows", name: "Arrow keys" },
] as const;
export type ControlScheme = (typeof CONTROL_SCHEMES)[number]["id"];
export const DEFAULT_CONTROLS: ControlScheme = "wasd";
/** Where the choice is kept in the browser's localStorage. */
export const CONTROLS_KEY = "elise-quest:controls";

const KEYS: Record<ControlScheme, { up: string; down: string; left: string; right: string }> = {
  wasd: { up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD" },
  arrows: { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" },
};

/** Stored text as a scheme; anything else gives the default. */
export function parseControls(text: string | null): ControlScheme {
  return CONTROL_SCHEMES.find((s) => s.id === text)?.id ?? DEFAULT_CONTROLS;
}

/** The walking axes from the keys held down: only the picked scheme's keys count. */
export function moveAxes(
  held: ReadonlySet<string>,
  scheme: ControlScheme,
): { fwd: number; strafe: number } {
  const k = KEYS[scheme];
  return {
    fwd: (held.has(k.up) ? 1 : 0) - (held.has(k.down) ? 1 : 0),
    strafe: (held.has(k.right) ? 1 : 0) - (held.has(k.left) ? 1 : 0),
  };
}

// The on-screen joystick (phones and tablets)
/** Inside this much of the joystick's reach she stands still. */
export const STICK_DEADZONE = 0.2;
/** Pushed at least this far out she runs, as with Shift. */
export const STICK_RUN = 0.9;

/** The joystick's tilt, x right and y down, each -1..1. */
export interface Stick {
  x: number;
  y: number;
}

/** A finger's offset from the joystick's centre (in pixels) as a tilt: nothing inside the dead zone, never longer than 1. */
export function stickVector(dx: number, dy: number, radius: number): Stick {
  const len = Math.hypot(dx, dy) / radius;
  if (!(len >= STICK_DEADZONE)) return { x: 0, y: 0 };
  const scale = Math.min(len, 1) / (len * radius);
  return { x: dx * scale, y: dy * scale };
}

/** What moves her this frame: the picked keys and the joystick together. Up on the joystick is forward. */
export function moveInput(
  held: ReadonlySet<string>,
  scheme: ControlScheme,
  stick: Stick,
): { fwd: number; strafe: number; sprint: boolean } {
  const keys = moveAxes(held, scheme);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  return {
    fwd: clamp(keys.fwd - stick.y),
    strafe: clamp(keys.strafe + stick.x),
    sprint:
      held.has("ShiftLeft") || held.has("ShiftRight") || Math.hypot(stick.x, stick.y) >= STICK_RUN,
  };
}
