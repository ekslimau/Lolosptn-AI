import Link from "next/link";
import { copy } from "@/config/copy";
import { cn, focusRing, tactileControlButton } from "@/components/ui";

export interface NavbarProps {
  activeRoute?: "home" | "kalkulator" | "syarat" | "paket";
}

const LINK =
  "min-h-11 items-center px-1 min-[360px]:px-2 text-sm font-semibold whitespace-nowrap hover:text-brand sm:px-3";

export function Navbar({ activeRoute = "home" }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-line bg-surface">
      <a
        href="#main-content"
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:border-2 focus:border-line focus:bg-accent-soft focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-accent-soft-fg",
          focusRing
        )}
      >
        {copy.nav.skipToContent}
      </a>

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 min-[360px]:px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-current={activeRoute === "home" ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 min-w-0 items-center font-display text-lg font-extrabold whitespace-nowrap text-fg min-[360px]:text-xl sm:text-2xl",
            focusRing
          )}
        >
          {copy.hero.brand}
        </Link>

        <nav
          aria-label={copy.nav.ariaLabel}
          className="flex shrink-0 items-center gap-1 sm:gap-2"
        >
          <Link href="/#keunggulan" className={cn("hidden text-fg md:inline-flex", LINK, focusRing)}>
            {copy.nav.links.keunggulan}
          </Link>
          <Link href="/#faq" className={cn("hidden text-fg md:inline-flex", LINK, focusRing)}>
            {copy.nav.links.faq}
          </Link>
          <Link
            href="/paket"
            aria-current={activeRoute === "paket" ? "page" : undefined}
            className={cn(
              "inline-flex text-brand underline-offset-4",
              activeRoute === "paket" && "underline",
              LINK,
              focusRing
            )}
          >
            {copy.nav.links.paket}
          </Link>
          <Link
            href="/kalkulator"
            aria-current={activeRoute === "kalkulator" ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-brand px-2 min-[360px]:px-3 text-sm font-bold whitespace-nowrap text-brand-fg hover:bg-brand-hover sm:px-4",
              tactileControlButton,
              focusRing
            )}
          >
            {copy.nav.cta}
          </Link>
        </nav>
      </div>
    </header>
  );
}
