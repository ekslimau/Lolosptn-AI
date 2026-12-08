import { describe, expect, it } from "vitest";
import { THEME_SCRIPT } from "@/config/themeScript";

function run(stored: string | null | Error, systemDark: boolean) {
  let theme = "";
  new Function("localStorage", "matchMedia", "document", THEME_SCRIPT)(
    {
      getItem: () => {
        if (stored instanceof Error) throw stored;
        return stored;
      },
    },
    () => ({ matches: systemDark }),
    { documentElement: { setAttribute: (_: string, v: string) => (theme = v) } }
  );
  return theme;
}

describe("skrip tema", () => {
  it("memakai pilihan tersimpan, selain itu ikut sistem", () => {
    expect(run("dark", false)).toBe("dark");
    expect(run("light", true)).toBe("light");
    expect(run(null, true)).toBe("dark");
    expect(run("aneh", false)).toBe("light");
    expect(run(new Error("diblokir"), true)).toBe("dark");
  });
});
