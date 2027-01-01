import { useState } from "react";
import { LOOK_MAX, LOOK_MIN, type LookKind } from "./sim/look";
import { readLook, writeLook } from "./settingsStore";

function Slider({ kind, label }: { kind: LookKind; label: string }) {
  const [level, setLevel] = useState(() => readLook(kind));
  return (
    <label className="mt-2 grid grid-cols-[4.5rem_minmax(0,1fr)_1.5rem] items-center gap-3 font-bold">
      {label}
      <input
        type="range"
        data-testid={`look-${kind}`}
        min={LOOK_MIN}
        max={LOOK_MAX}
        step={1}
        value={level}
        onChange={(e) => {
          const next = Number(e.target.value);
          writeLook(kind, next);
          setLevel(next);
        }}
        className="h-6 w-full cursor-pointer touch-pan-y accent-dialogue-accent"
      />
      <span data-testid={`look-${kind}-value`} className="text-right tabular-nums">
        {level}
      </span>
    </label>
  );
}

/**
 * "Sensitivity": how fast a drag turns the camera, shown in Options on the title screen and on the pause screen.
 * A screen with a mouse gets the mouse slider, a touch screen the touch one, and a device with both gets both.
 */
export function LookOption() {
  const [has] = useState(() => {
    const touch = window.matchMedia("(any-pointer: coarse)").matches;
    return { touch, mouse: !touch || window.matchMedia("(any-pointer: fine)").matches };
  });
  return (
    <div className="mt-5" role="group" aria-labelledby="options-look">
      <h3 id="options-look" className="text-sm font-bold tracking-widest uppercase opacity-70">
        Sensitivity
      </h3>
      {has.mouse && <Slider kind="mouse" label="Mouse" />}
      {has.touch && <Slider kind="touch" label="Touch" />}
    </div>
  );
}
