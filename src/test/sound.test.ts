import { describe, expect, it } from "vitest";
import { musicIn } from "@/game/sim/sound";

describe("the music", () => {
  it("is the house music in every room of the house", () => {
    expect(musicIn("bedroom")).toBe("house");
    expect(musicIn("living")).toBe("house");
    expect(musicIn("washroom")).toBe("house");
  });

  it("is the store music in the store", () => {
    expect(musicIn("store")).toBe("store");
  });
});
