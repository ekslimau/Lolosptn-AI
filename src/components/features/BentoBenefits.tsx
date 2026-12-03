import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { cn, focusRing } from "@/components/ui";

/** Centang = termasuk, garis = tidak. */
function Mark({ on }: { on: boolean }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("inline-block size-5 align-middle", on ? "text-brand" : "text-fg-subtle")}
      >
        <path d={on ? "M2.5 8.5l3.5 3.5 7.5-8" : "M4 8h8"} />
      </svg>
      <span className="sr-only">{on ? copy.bento.yes : copy.bento.no}</span>
    </>
  );
}

export function BentoBenefits() {
  return (
    <section
      id="keunggulan"
      aria-labelledby="keunggulan-heading"
      className="relative scroll-mt-20 overflow-hidden border-y-2 border-line bg-accent-soft"
    >
      <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <h2 id="keunggulan-heading" data-fx="rise" className="text-4xl sm:text-5xl">
        {copy.bento.title}
      </h2>
      <p data-fx="rise" className="mt-2 max-w-xl text-base text-fg-muted">
        {copy.bento.subtitle}
      </p>

      <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div className="min-w-0 overflow-hidden rounded-card border-2 border-line">
        <table className="w-full bg-surface text-left text-sm sm:text-base">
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
                  <Mark on />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div>
          <h3 className="font-display text-2xl font-extrabold">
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
              "mt-4 inline-flex min-h-11 items-center rounded-control border-2 border-line bg-surface px-5 text-sm font-bold text-fg hover:bg-surface-muted",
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
