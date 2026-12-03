"use client";

import { useId } from "react";
import { copy } from "@/config/copy";
import { cn, focusRing } from "@/components/ui";
import { bumpScore } from "@/lib/steps";

const STEP_BUTTON =
  "min-h-14 w-14 shrink-0 cursor-pointer rounded-control bg-device-fn text-lg font-bold text-brand-fg";

/** Layar mesin hitung: kolom skor ketik + tombol -5 / +5. */
export function ScoreScreen({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-bold text-brand-fg">
        {label}
      </label>
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          aria-label={copy.keypad.kurang}
          onClick={() => onChange(bumpScore(value, -5))}
          className={cn(STEP_BUTTON, focusRing)}
        >
          −5
        </button>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 7))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "min-h-14 w-full min-w-0 rounded-control bg-surface text-center font-led text-5xl font-black text-fg",
            focusRing
          )}
        />
        <button
          type="button"
          aria-label={copy.keypad.tambah}
          onClick={() => onChange(bumpScore(value, 5))}
          className={cn(STEP_BUTTON, focusRing)}
        >
          +5
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="rounded-control bg-surface px-3 py-1.5 text-sm font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
