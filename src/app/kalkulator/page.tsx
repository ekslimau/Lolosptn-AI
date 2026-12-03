import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeCalculator } from "@/components/features";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";

export const metadata: Metadata = {
  title: copy.meta.kalkulatorTitle,
  description: copy.meta.kalkulatorDescription,
};

// searchParams harus di dalam Suspense agar halaman tetap bisa diprerender
export default function KalkulatorPage({ searchParams }: PageProps<"/kalkulator">) {
  return (
    <Suspense fallback={<HomeCalculator />}>
      <CalculatorWithScore searchParams={searchParams} />
    </Suspense>
  );
}

async function CalculatorWithScore({
  searchParams,
}: Pick<PageProps<"/kalkulator">, "searchParams">) {
  // Skor dari lembar di beranda; nilai dari URL hanya dipakai jika masih di rentang sah
  const { skor } = await searchParams;
  const n = typeof skor === "string" ? Number(skor) : NaN;
  const { min, max } = APP_CONFIG.inputBounds.snbt;
  const initialScore = Number.isInteger(n) && n >= min && n <= max ? String(n) : "";

  return <HomeCalculator initialScore={initialScore} />;
}
