import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { cn, focusRing } from "@/components/ui";
import { PencilLine } from "./PencilLine";

/** Bulatan lembar jawaban: terisi = termasuk. */
function Mark({ on, fx }: { on: boolean; fx?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        data-fx={fx ? "mark" : undefined}
        className={cn(
          "inline-block size-4 rounded-full border-2 align-middle",
          on ? "border-fg bg-fg" : "border-line"
        )}
      />
      <span className="sr-only">{on ? copy.bento.yes : copy.bento.no}</span>
    </>
  );
}

export function BentoBenefits() {
  return (
    <section
      id="keunggulan"
      aria-labelledby="keunggulan-heading"
      className="relative scroll-mt-20 overflow-hidden border-y-2 border-dashed border-line bg-accent-soft"
    >
      {/* Deret pilihan A-E dekoratif: hanya di xl agar tidak tumpang tindih judul */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-8 hidden gap-3 xl:flex"
      >
        {["A", "B", "C", "D", "E"].map((letter) => (
          <span
            key={letter}
            className="relative grid size-20 place-items-center rounded-full border-2 border-brand/40"
          >
            <span data-fx="bubble" className="absolute inset-1 rounded-full bg-brand/15" />
            <span className="relative font-display text-3xl font-extrabold text-brand/60">
              {letter}
            </span>
          </span>
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <h2 id="keunggulan-heading" data-fx="rise" className="soal text-4xl sm:text-5xl">
        {copy.bento.title}
      </h2>
      <PencilLine />
      <p data-fx="rise" className="mt-2 max-w-xl text-base text-fg-muted">
        {copy.bento.subtitle}
      </p>

      <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div className="reg-marks min-w-0">
        <table className="w-full border-2 border-line bg-surface text-left text-sm sm:text-base">
          <thead className="bg-brand text-brand-fg">
            <tr>
              <th scope="col" className="px-3 py-2 font-bold sm:px-4">
                {copy.bento.colFeature}
              </th>
              <th scope="col" className="w-16 px-1 py-2 text-center font-bold sm:w-24">
                {copy.bento.colFree}
              </th>
              <th scope="col" className="w-20 px-1 py-2 text-center font-bold sm:w-28">
                {copy.bento.colPaid}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {copy.bento.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-3 py-3 font-medium sm:px-4">
                  {row.label}
                </th>
                <td className="text-center">
                  <Mark on={row.free} />
                </td>
                <td className="text-center">
                  <Mark on fx />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div>
          <h3 className="font-display text-2xl font-extrabold uppercase">
            {copy.bento.codeTitle}
          </h3>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-base leading-snug marker:font-bold marker:text-brand">
            {copy.bento.codeSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-fg-muted">
            {copy.packages.deliveryEstimateLabel} {APP_CONFIG.seller.deliveryEstimate}.{" "}
            {copy.packages.serviceHoursLabel} {APP_CONFIG.seller.serviceHours}.
          </p>
          <Link
            href="/paket"
            className={cn(
              "mt-4 inline-flex min-h-11 items-center border-2 border-line bg-surface px-5 text-sm font-bold text-fg hover:bg-surface-muted",
              focusRing
            )}
          >
            {copy.bento.codeCta}
          </Link>
        </div>
      </div>
      </div>
    </section>
  );
}
