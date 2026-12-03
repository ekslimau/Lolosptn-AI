import type { Metadata } from "next";
import { Suspense } from "react";
import { CalculatorFallback, HomeCalculator } from "@/components/features/HomeCalculator";
import { copy } from "@/config/copy";

export const metadata: Metadata = {
  title: copy.meta.kalkulatorTitle,
  description: copy.meta.kalkulatorDescription,
};

// useSearchParams harus di dalam Suspense agar halaman tetap bisa diprerender
export default function KalkulatorPage() {
  return (
    <Suspense fallback={<CalculatorFallback />}>
      <HomeCalculator />
    </Suspense>
  );
}
