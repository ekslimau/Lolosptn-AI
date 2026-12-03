import type { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { Footer, Navbar } from "@/components/features";
import { PageFx } from "@/components/features/PageFx";
import { PaymentPlaceholder } from "@/components/features/PaymentPlaceholder";
import { PencilLine } from "@/components/features/PencilLine";
import { cn, focusRing } from "@/components/ui";

export const metadata: Metadata = {
  title: copy.packages.title,
  description: copy.packages.subtitle,
};

const TEXT_LINK =
  "inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4";

export default function PaketPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activeRoute="paket" />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-12 lg:px-8"
      >
        <h1 className="text-5xl sm:text-6xl">{copy.packages.title}</h1>
        <PencilLine />
        <p className="mt-2 max-w-xl text-base">{copy.packages.subtitle}</p>
        <p className="mt-1 max-w-xl text-sm text-fg-muted">
          {copy.packages.deliveryNotice} {copy.packages.deliveryEstimateLabel}{" "}
          {APP_CONFIG.seller.deliveryEstimate}.
        </p>

        <ul className="reg-marks mt-8 border-2 border-line bg-surface">
          {copy.packages.items.map((item) => (
            <li
              key={item.key}
              data-fx="rise"
              className="grid grid-cols-1 gap-3 border-b-2 border-line p-4 last:border-b-0 sm:grid-cols-[1fr_14rem] sm:gap-8 sm:p-6"
            >
              <div className="min-w-0">
                <h2 className="text-3xl">{item.name}</h2>
                <p className="text-sm font-bold text-brand">{item.badge}</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-muted">
                  {item.description}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-display text-4xl font-extrabold tabular-nums sm:text-right">
                  {item.priceLabel}
                </p>
                <PaymentPlaceholder packageName={item.name} priceLabel={item.priceLabel} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-6">
          <Link href="/kalkulator" className={cn(TEXT_LINK, focusRing)}>
            {copy.packages.haveCode}
          </Link>
          <Link href="/syarat" className={cn(TEXT_LINK, focusRing)}>
            {copy.packages.syaratLinkLabel}
          </Link>
        </div>
      </main>

      <Footer />
      <PageFx />
    </div>
  );
}
