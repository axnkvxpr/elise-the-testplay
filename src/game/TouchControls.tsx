import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { stickVector, type Stick } from "./sim/controls";

/** How far the knob travels from the joystick's centre, in pixels. */
const STICK_REACH = 44;

const ROUND =
  "pointer-events-auto touch-none select-none rounded-full border-[3px] border-dialogue-accent bg-dialogue/80 text-dialogue-accent shadow-xl backdrop-blur-sm";

// A press on the screen counts as the same key on a keyboard, so every rule for that key holds here too.
const key = (type: "keydown" | "keyup", code: string) =>
  window.dispatchEvent(new KeyboardEvent(type, { code }));

/**
 * The controls for phones and tablets: a joystick (bottom left) that walks her, and runs when pushed
 * right out; an "E" button (bottom right) that is the E key, held at doors; and a pause button.
 * `stick` is the game's own joystick state, written here and read by the game each frame.
 */
export function TouchControls({ stick }: { stick: Stick }) {
  const knob = useRef<HTMLDivElement>(null);
  const finger = useRef<{ id: number; cx: number; cy: number } | null>(null);

  const tilt = (x: number, y: number) => {
    stick.x = x;
    stick.y = y;
    if (knob.current)
      knob.current.style.transform = `translate(${x * STICK_REACH}px, ${y * STICK_REACH}px)`;
  };
  const move = (e: ReactPointerEvent) => {
    const f = finger.current;
    if (!f || f.id !== e.pointerId) return;
    const v = stickVector(e.clientX - f.cx, e.clientY - f.cy, STICK_REACH);
    tilt(v.x, v.y);
  };
  const release = (e: ReactPointerEvent) => {
    if (finger.current?.id !== e.pointerId) return;
    finger.current = null;
    tilt(0, 0);
  };
  // Hidden again (a pause, a conversation): she stops, and E is let go.
  useEffect(
    () => () => {
      stick.x = 0;
      stick.y = 0;
      key("keyup", "KeyE");
    },
    [stick],
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 font-soft"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        data-testid="joystick"
        aria-label="Move"
        className={`${ROUND} absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-[max(1.5rem,env(safe-area-inset-left))] flex size-32 items-center justify-center`}
        onPointerDown={(e) => {
          if (finger.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const box = e.currentTarget.getBoundingClientRect();
          finger.current = {
            id: e.pointerId,
            cx: box.left + box.width / 2,
            cy: box.top + box.height / 2,
          };
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div ref={knob} className="size-14 rounded-full bg-dialogue-accent" />
      </div>
      <button
        type="button"
        data-testid="touch-e"
        aria-label="E: use, talk, hold at a door"
        className={`${ROUND} absolute right-[max(1.5rem,env(safe-area-inset-right))] bottom-[max(4.5rem,env(safe-area-inset-bottom))] size-20 text-3xl font-bold active:bg-dialogue-accent active:text-dialogue`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          key("keydown", "KeyE");
        }}
        onPointerUp={() => key("keyup", "KeyE")}
        onPointerCancel={() => key("keyup", "KeyE")}
        onContextMenu={(e) => e.preventDefault()}
      >
        E
      </button>
      <button
        type="button"
        data-testid="touch-pause"
        aria-label="Pause"
        className={`${ROUND} absolute top-14 left-4 size-11 text-lg font-bold`}
        onClick={() => key("keydown", "Escape")}
      >
        II
      </button>
    </div>
  );
}
