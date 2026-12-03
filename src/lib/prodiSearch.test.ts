import { describe, expect, it } from "vitest";
import { DATASET_ITEMS } from "@/lib/dataset";
import { PTN_SHORT, matchesWords, prodiSearchText } from "./prodiSearch";

const find = (query: string) =>
  DATASET_ITEMS.filter((item) => matchesWords(prodiSearchText(item), query));
const ptnIds = (query: string) => [...new Set(find(query).map((i) => i.id_ptn))];

describe("pencarian prodi", () => {
  it("semua PTN di dataset punya nama pendek", () => {
    for (const item of DATASET_ITEMS) expect(PTN_SHORT[item.id_ptn]).toBeDefined();
  });

  it("singkatan kampus menunjuk kampus yang benar", () => {
    expect(ptnIds("unair")).toEqual([381]);
    expect(ptnIds("its")).toEqual([382]);
    expect(ptnIds("ub")).toEqual([372]);
    expect(ptnIds("upn veteran")).toEqual([385]);
  });

  it("gabungan prodi dan kampus", () => {
    expect(find("informatika upn").map((i) => i.kode_prodi)).toContain("13851006");
    expect(find("informatika its").map((i) => i.kode_prodi)).toContain("13821020");
    expect(ptnIds("kedokteran unair")).toEqual([381]);
    expect(find("kedokteran unair").length).toBeGreaterThan(0);
  });
});
