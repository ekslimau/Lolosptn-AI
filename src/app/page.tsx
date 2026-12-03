import { LandingPage } from "@/components/features/LandingPage";
import type { HeroSample } from "@/components/features/HeroSection";
import { findProdiByKode } from "@/lib/dataset";
import { predictSnbt, toSnbtTarget } from "@/lib/prediction";
import { shortPtn } from "@/lib/prodiSearch";

// Dua prodi contoh di beranda. Angkanya dihitung dari dataset, tidak ditulis tangan.
const SAMPLE_KODE = ["13851006", "13821020"];
const SAMPLE_SCORE = 618;

function buildSamples(): HeroSample[] {
  return SAMPLE_KODE.flatMap((kode) => {
    const prodi = findProdiByKode(kode);
    const target = prodi ? toSnbtTarget(prodi) : null;
    if (!prodi || !target) return [];
    return [
      {
        kode,
        nama: `${prodi.nama} (${prodi.jenjang})`,
        ptn: shortPtn(prodi),
        target,
        initial: predictSnbt(
          { mode: "average", averageScore: SAMPLE_SCORE },
          target
        ),
      },
    ];
  });
}

export default function HomePage() {
  return <LandingPage samples={buildSamples()} sampleScore={SAMPLE_SCORE} />;
}
