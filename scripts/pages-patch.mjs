// Jalankan di salinan sementara repo: mengubah aplikasi menjadi demo statis untuk GitHub Pages.
import fs from "node:fs";

const BASE = "/Lolosptn-AI";
// Alamat Worker perantara Gemini (worker/). Kosong: Lolo hanya menjawab dari FAQ.
const LOLO_URL = process.env.LOLO_URL?.trim();

// Skrip ini menghapus sumber; jangan pernah jalan di repo asli
if (fs.existsSync(".git")) throw new Error("jalankan di salinan, lewat scripts/build-pages.sh");

function edit(file, pairs) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  for (const [from, to] of pairs) {
    const next = s.replace(from, () => to);
    if (next === s) throw new Error(`${file}: pola tidak ketemu: ${from}`);
    s = next;
  }
  fs.writeFileSync(file, s);
}

fs.rmSync("src/app/api", { recursive: true });
fs.rmSync("src/app/design", { recursive: true });

fs.writeFileSync(
  "next.config.ts",
  `import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  basePath: "${BASE}",
  trailingSlash: true,
  typescript: { ignoreBuildErrors: true },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
export default nextConfig;
`
);

edit("src/lib/dataset.ts", [["`/data/ptn/${idPtn}.json`, {", `\`${BASE}/data/ptn/\${idPtn}.json\`, {`]]);
edit("src/lib/metrics.ts", [['void fetch("/api/metric"', 'if (0) void fetch("/api/metric"']]);
edit("src/components/features/LoloChatbox.tsx", [
  ["<a href={PAGE_LINKS[m.faqId].href}", `<a href={"${BASE}" + PAGE_LINKS[m.faqId].href}`],
  ...(LOLO_URL
    ? [['fetch("/api/chat", {', `fetch(${JSON.stringify(LOLO_URL)}, {`]]
    : [
        // Tanpa perantara: jangan kirim pertanyaan, dan jangan sebut AI yang tidak ada
        ['      const res = await fetch("/api/chat", {', '      if (process.env.NODE_ENV) throw new Error("demo statis");\n      const res = await fetch("/api/chat", {'],
        ["Pertanyaan lain dibantu AI Google, jadi jangan tulis data pribadi. Selebihnya, chat admin.", "Selebihnya, chat admin."],
      ]),
]);

edit("src/components/features/HomeCalculator.tsx", [
  ['const PATH = "/kalkulator";', `const PATH = "${BASE}/kalkulator/";`],
  // Ringkasan dan alternatif butuh server
  ['    fetch("/api/recommend", {', '    if (process.env.NODE_ENV) return;\n    fetch("/api/recommend", {'],
  [/ {20}<FreeInsightsCard\n[\s\S]*?\/>\n {20}<TrenChart jalur=\{result\.jalur\} items=\{trenItems\} \/>\n/, ""],
  // Kolom premium diganti tren agar desktop tidak menyisakan kolom kosong
  [
    / {18}<div ref=\{premiumRef\}[\s\S]*?<\/AnimatePresence>\n {18}<\/div>\n/,
    '                  <div className="min-w-0 lg:col-span-5">\n                    <TrenChart jalur={result.jalur} items={trenItems} />\n                  </div>\n',
  ],
]);

edit("src/app/paket/page.tsx", [
  [/import \{ PaymentPlaceholder \}[^\n]*\n/, ""],
  [/ *<PaymentPlaceholder [^\n]*\n/, ""],
  [/ {8}<p className="mt-1 max-w-xl text-sm text-fg-muted">[\s\S]*?<\/p>\n/,
    '        <Callout tone="warning" title="Pembelian belum dibuka">\n          <p>Ini demo statis. Kode akses belum bisa dibeli atau dipakai di sini.</p>\n        </Callout>\n'],
  [/ {10}<Link href="\/kalkulator"[\s\S]*?<\/Link>\n/, ""],
  ['import { cn, focusRing } from "@/components/ui";', 'import { Callout, cn, focusRing } from "@/components/ui";'],
]);
console.log("patch selesai");
