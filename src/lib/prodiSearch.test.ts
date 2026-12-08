import { describe, expect, it } from "vitest";
import { DATASET_ITEMS, getPtnList } from "@/lib/dataset";
import { PTN_SHORT, matchesWords, ptnSearchText } from "./prodiSearch";

const ptnIds = (query: string) =>
  getPtnList()
    .filter((p) => matchesWords(ptnSearchText(p.id_ptn, p.nama_ptn), query))
    .map((p) => p.id_ptn);

describe("pencarian kampus", () => {
  it("semua PTN di dataset punya nama pendek", () => {
    for (const item of DATASET_ITEMS) expect(PTN_SHORT[item.id_ptn]).toBeDefined();
  });

  it("singkatan dan alias menunjuk kampus yang benar", () => {
    expect(ptnIds("unair")).toEqual([381]);
    expect(ptnIds("its")).toEqual([382]);
    expect(ptnIds("ub")).toEqual([372]);
    expect(ptnIds("unibraw")).toEqual([372]);
    expect(ptnIds("upn veteran")).toEqual([385]);
  });
});
