"use client";

import { useEffect } from "react";

/** Memuat gerak halaman setelah browser senggang. Tidak merender apa pun. */
export function PageFx() {
  useEffect(() => {
    let cancelled = false;
    let stop: (() => void) | undefined;
    const start = () => {
      import("@/lib/pageMotion")
        .then(({ startPageMotion }) => {
          if (!cancelled) stop = startPageMotion();
        })
        // Gagal memuat: halaman tetap utuh tanpa animasi
        .catch(() => {});
    };
    // Safari belum punya requestIdleCallback
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(start) : window.setTimeout(start, 200);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      stop?.();
    };
  }, []);

  return null;
}
