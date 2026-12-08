"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { cn, focusRing } from "@/components/ui";
import { THEME_KEY, THEME_SCRIPT } from "@/config/themeScript";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.dataset.theme === "dark";

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  // Remount ganda di mode dev menghapus atribut <html>; pasang lagi
  useLayoutEffect(() => {
    if (!document.documentElement.dataset.theme) new Function(THEME_SCRIPT)();
  }, []);

  function toggle() {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-fg-muted hover:text-link",
        focusRing
      )}
    >
      <span
        aria-hidden="true"
        className={cn("flex h-5 w-9 items-center rounded-full border-2 border-line-strong px-0.5", dark && "justify-end bg-brand")}
      >
        <span className={cn("size-3 rounded-full", dark ? "bg-brand-fg" : "bg-line-strong")} />
      </span>
      Mode gelap
    </button>
  );
}
