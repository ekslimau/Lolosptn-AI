/** Gabungkan className kondisional tanpa dependensi tambahan. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Kelas fokus yang konsisten & terlihat (WCAG 2.4.7 + Forced Colors). */
export const focusRing =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/** Tombol ditekan turun 1px; hormati prefers-reduced-motion. */
export const tactileCardButton =
  "transition-colors duration-150 active:translate-y-px motion-reduce:transform-none motion-reduce:transition-none";

export const tactileControlButton = tactileCardButton;
