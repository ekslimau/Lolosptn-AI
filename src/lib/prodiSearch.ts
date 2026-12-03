// Nama pendek 17 PTN dan pencarian prodi lintas PTN.
import type { ProdiIndexItem } from "@/lib/dataset";

// short dipakai di layar; alias hanya untuk pencarian.
export const PTN_SHORT: Readonly<Record<number, { short: string; alias: string }>> = {
  371: { short: "UNEJ", alias: "" },
  372: { short: "UB", alias: "unibraw" },
  373: { short: "UM", alias: "" },
  374: { short: "UIN Malang", alias: "uinmalang maliki" },
  381: { short: "UNAIR", alias: "" },
  382: { short: "ITS", alias: "" },
  383: { short: "UNESA", alias: "" },
  384: { short: "UTM", alias: "trunojoyo" },
  385: { short: "UPN Veteran", alias: "upnvjt upnjatim jatim" },
  386: { short: "UINSA", alias: "uinsby" },
  471: { short: "Poliwangi", alias: "" },
  472: { short: "Polije", alias: "" },
  473: { short: "PNM", alias: "" },
  474: { short: "Polinema", alias: "" },
  481: { short: "PPNS", alias: "" },
  482: { short: "PENS", alias: "" },
  483: { short: "Poltera", alias: "" },
};

export function shortPtn(item: Pick<ProdiIndexItem, "id_ptn" | "nama_ptn">): string {
  return PTN_SHORT[item.id_ptn]?.short ?? item.nama_ptn;
}

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** Teks yang dicari: nama prodi, nama PTN, nama pendek, dan alias. */
export function prodiSearchText(item: ProdiIndexItem): string {
  const ptn = PTN_SHORT[item.id_ptn];
  return `${item.nama} ${item.jenjang} ${item.nama_ptn} ${ptn?.short ?? ""} ${ptn?.alias ?? ""}`;
}

/** Tiap kata yang diketik harus menjadi awalan sebuah kata di teks. */
export function matchesWords(text: string, query: string): boolean {
  const haystack = words(text);
  return words(query).every((q) => haystack.some((w) => w.startsWith(q)));
}
