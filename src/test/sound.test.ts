import { describe, expect, it } from "vitest";
import { musicIn, parseSfx, sfxText } from "@/game/sim/sound";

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

describe("the Keep SFX choice", () => {
  it("is on until it is switched off", () => {
    expect(parseSfx(null)).toBe(true);
    expect(parseSfx("anything")).toBe(true);
  });

  it("is remembered both ways", () => {
    expect(parseSfx(sfxText(false))).toBe(false);
    expect(parseSfx(sfxText(true))).toBe(true);
  });
});
