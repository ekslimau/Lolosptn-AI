"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { shouldRunScene } from "@/lib/sceneGate";

/** Kertas bulatan di belakang hero: CSS dulu, lalu three.js bila perangkat sanggup. */
export function HeroPaper({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const run = shouldRunScene({
      width: window.innerWidth,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      saveData: connection?.saveData === true,
      webgl: "WebGLRenderingContext" in window,
    });
    if (!run) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("@/lib/heroScene")
        .then(({ mountHeroScene }) => {
          if (!cancelled) dispose = mountHeroScene(host);
        })
        // WebGL diblokir atau unduhan gagal: latar CSS tetap tampil
        .catch(() => {});
    });
    observer.observe(host);

    return () => {
      cancelled = true;
      observer.disconnect();
      dispose?.();
    };
  }, []);

  return (
    <div ref={ref} className="hero-paper">
      {children}
    </div>
  );
}
