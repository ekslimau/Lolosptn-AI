"use client";

import type { ReactNode } from "react";
import { copy } from "@/config/copy";
import { cn, focusRing } from "@/components/ui";
import { pressKey, type KeypadKey } from "@/lib/steps";

const KEYS: readonly KeypadKey[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "hapus", "0", "bersih"];

const KEY =
  "min-h-11 cursor-pointer rounded-control text-xl font-bold active:translate-y-px motion-reduce:transform-none";

/** Pintasan demo di layar lebar. Di HP keyboard angka bawaan yang dipakai. */
export function Keypad({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (next: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="hidden gap-2 md:grid md:grid-cols-3">
      {KEYS.map((key) => {
        const isFn = key === "hapus" || key === "bersih";
        return (
          <button
            key={key}
            type="button"
            aria-label={isFn ? copy.keypad[key] : undefined}
            onClick={() => onChange(pressKey(value, key))}
            className={cn(
              KEY,
              isFn ? "bg-device-fn text-brand-fg" : "bg-surface text-fg",
              focusRing
            )}
          >
            {key === "hapus" ? "⌫" : key === "bersih" ? "C" : key}
          </button>
        );
      })}
      {children}
    </div>
  );
}
