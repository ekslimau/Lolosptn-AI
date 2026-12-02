import type { Metadata } from "next";
import Link from "next/link";
import { copy } from "@/config/copy";
import { Footer, Navbar } from "@/components/features";
import { PaymentPlaceholder } from "@/components/features/PaymentPlaceholder";

export const metadata: Metadata = {
  title: copy.packages.title,
  description: copy.packages.subtitle,
};

export default function PaketPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="mb-6 space-y-2.5 sm:mb-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg sm:text-4xl">
            {copy.packages.title}
          </h1>
          <p className="max-w-2xl text-sm font-medium text-fg-muted sm:text-base">
            {copy.packages.subtitle}
          </p>
          <p className="max-w-2xl text-sm font-medium text-fg-muted">
            {copy.packages.deliveryNotice}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {copy.packages.items.map((item) => (
            <article
              key={item.key}
              className="flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 shadow-card"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider text-fg-muted uppercase">{item.badge}</p>
                <h2 className="font-display text-xl font-bold text-fg">{item.name}</h2>
                <p className="font-display text-2xl font-bold text-fg">{item.priceLabel}</p>
              </div>
              <p className="text-sm leading-relaxed font-medium text-fg-muted">{item.description}</p>
              <PaymentPlaceholder packageName={item.name} priceLabel={item.priceLabel} />
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link href="/kalkulator" className="text-brand underline underline-offset-4">
            Sudah punya kode? Buka kalkulator
          </Link>
          <Link href="/syarat" className="text-brand underline underline-offset-4">
            {copy.packages.syaratLinkLabel}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
