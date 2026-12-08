import Link from "next/link";
import { copy } from "@/config/copy";
import { cn, focusRing } from "@/components/ui";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/#keunggulan", label: copy.nav.links.keunggulan },
  { href: "/kalkulator", label: copy.nav.links.kalkulator },
  { href: "/#faq", label: copy.nav.links.faq },
  { href: "/syarat", label: copy.nav.links.syarat },
];

export function Footer() {
  return (
    <footer className="border-t-[3px] border-line bg-surface">
      {/* Ruang bawah agar tombol Lolo tidak menutupi tautan di layar kecil */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-4 pt-6 pb-24 sm:px-6 md:flex-row md:items-center md:pr-24 md:pb-6 lg:px-8">
        <div>
          <p className="font-display text-lg font-extrabold">{copy.footer.brandNote}</p>
          <p className="text-sm text-fg-muted">{copy.footer.tagline}</p>
        </div>

        <nav aria-label={copy.footer.navLabel}>
          <ul className="flex flex-wrap items-center gap-x-5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "inline-flex min-h-11 items-center text-sm font-semibold text-fg-muted hover:text-link",
                    focusRing
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
