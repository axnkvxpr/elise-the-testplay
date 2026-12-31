import { describe, expect, it } from "vitest";
import { DEFAULT_CONTROLS, moveAxes, moveInput, parseControls, stickVector } from "@/game/sim/controls";

describe("movement keys", () => {
  it("W A S D walks her only when W A S D is picked", () => {
    const held = new Set(["KeyW", "KeyD"]);
    expect(moveAxes(held, "wasd")).toEqual({ fwd: 1, strafe: 1 });
    expect(moveAxes(held, "arrows")).toEqual({ fwd: 0, strafe: 0 });
  });

  it("the arrow keys walk her only when the arrow keys are picked", () => {
    const held = new Set(["ArrowDown", "ArrowLeft"]);
    expect(moveAxes(held, "arrows")).toEqual({ fwd: -1, strafe: -1 });
    expect(moveAxes(held, "wasd")).toEqual({ fwd: 0, strafe: 0 });
  });

  it("starts on W A S D and ignores a stored value it does not know", () => {
    expect(DEFAULT_CONTROLS).toBe("wasd");
    expect(parseControls(null)).toBe("wasd");
    expect(parseControls("joystick")).toBe("wasd");
    expect(parseControls("arrows")).toBe("arrows");
  });
});

describe("the on-screen joystick", () => {
  it("does nothing near its centre and is never longer than its reach", () => {
    expect(stickVector(4, -4, 44)).toEqual({ x: 0, y: 0 });
    const far = stickVector(300, 0, 44);
    expect(far.x).toBeCloseTo(1);
    expect(far.y).toBeCloseTo(0);
    const half = stickVector(0, -22, 44);
    expect(half.y).toBeCloseTo(-0.5);
  });

  it("walks her forward when pushed up, whatever keys are picked", () => {
    const none = new Set<string>();
    expect(moveInput(none, "wasd", { x: 0, y: -0.5 })).toEqual({ fwd: 0.5, strafe: 0, sprint: false });
    expect(moveInput(none, "arrows", { x: 0.5, y: 0 })).toEqual({ fwd: 0, strafe: 0.5, sprint: false });
  });

  it("runs when pushed right out, and with Shift", () => {
    const none = new Set<string>();
    expect(moveInput(none, "wasd", { x: 0, y: -1 }).sprint).toBe(true);
    expect(moveInput(none, "wasd", { x: 0, y: -0.6 }).sprint).toBe(false);
    expect(moveInput(new Set(["KeyW", "ShiftLeft"]), "wasd", { x: 0, y: 0 })).toEqual({ fwd: 1, strafe: 0, sprint: true });
  });

  it("leaves the keyboard as it was when untouched", () => {
    expect(moveInput(new Set(["KeyW", "KeyD"]), "wasd", { x: 0, y: 0 })).toEqual({ fwd: 1, strafe: 1, sprint: false });
  });
});
