import { useState } from "react";
import { setSoundsOn, soundsOn } from "./sound";

/** The "Keep SFX" checkbox, shown in Options on the title screen and on the pause screen. Unticked, the game is silent. */
export function SfxOption() {
  const [on, setOn] = useState(soundsOn);
  return (
    <div className="mt-5">
      <h3 className="text-sm font-bold tracking-widest uppercase opacity-70">Sound</h3>
      <label className="mt-2 flex cursor-pointer items-center gap-3 font-bold">
        <input
          type="checkbox"
          data-testid="keep-sfx"
          checked={on}
          onChange={(e) => {
            setSoundsOn(e.target.checked);
            setOn(e.target.checked);
          }}
          className="size-5 cursor-pointer accent-dialogue-accent"
        />
        Keep SFX
      </label>
    </div>
  );
}
