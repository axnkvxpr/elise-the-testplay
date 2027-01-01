import { describe, expect, it } from "vitest";
import { DEFAULT_LOOK, LOOK_BASE, lookKind, lookRate, parseLook } from "@/game/sim/look";

describe("look sensitivity", () => {
  it("starts in the middle, at the speed the game had before the option", () => {
    expect(parseLook(null)).toBe(DEFAULT_LOOK);
    expect(lookRate(DEFAULT_LOOK)).toBeCloseTo(LOOK_BASE);
  });

  it("turns the camera faster the higher it is set", () => {
    expect(lookRate(1)).toBeCloseTo(LOOK_BASE / 5);
    expect(lookRate(10)).toBeCloseTo(LOOK_BASE * 2);
    expect(lookRate(7)).toBeGreaterThan(lookRate(6));
  });

  it("ignores a stored value outside 1 to 10", () => {
    expect(parseLook("8")).toBe(8);
    expect(parseLook("0")).toBe(DEFAULT_LOOK);
    expect(parseLook("11")).toBe(DEFAULT_LOOK);
    expect(parseLook("2.5")).toBe(DEFAULT_LOOK);
    expect(parseLook("fast")).toBe(DEFAULT_LOOK);
  });

  it("gives a finger its own setting, and a mouse or pen the other", () => {
    expect(lookKind("touch")).toBe("touch");
    expect(lookKind("mouse")).toBe("mouse");
    expect(lookKind("pen")).toBe("mouse");
  });
});
