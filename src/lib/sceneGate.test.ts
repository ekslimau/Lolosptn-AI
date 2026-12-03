import { describe, expect, it } from "vitest";
import { shouldRunScene } from "./sceneGate";

const ok = { width: 1440, reduced: false, saveData: false, webgl: true };

describe("shouldRunScene", () => {
  it("jalan di layar lebar yang mendukung", () => {
    expect(shouldRunScene(ok)).toBe(true);
    expect(shouldRunScene({ ...ok, width: 768 })).toBe(true);
  });

  it("tidak jalan di HP, hemat gerak, hemat data, atau tanpa WebGL", () => {
    expect(shouldRunScene({ ...ok, width: 767 })).toBe(false);
    expect(shouldRunScene({ ...ok, reduced: true })).toBe(false);
    expect(shouldRunScene({ ...ok, saveData: true })).toBe(false);
    expect(shouldRunScene({ ...ok, webgl: false })).toBe(false);
  });
});
