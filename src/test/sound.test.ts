import { describe, expect, it } from "vitest";
import { houseMusicIn } from "@/game/sim/sound";

describe("the house music", () => {
  it("plays in every room of the house", () => {
    expect(houseMusicIn("bedroom")).toBe(true);
    expect(houseMusicIn("living")).toBe(true);
    expect(houseMusicIn("washroom")).toBe(true);
  });

  it("stops at the store", () => {
    expect(houseMusicIn("store")).toBe(false);
  });
});
