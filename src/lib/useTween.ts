"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

/** Angka yang bergerak dari nilai terakhir ke nilai baru; langsung bila hemat gerak. */
export function useTween(target: number, from: number = target): number {
  const reduced = useReducedMotionSafe();
  const [value, setValue] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    if (reduced) {
      current.current = target;
      return;
    }
    const controls = animate(current.current, target, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        current.current = latest;
        setValue(latest);
      },
    });
    return () => controls.stop();
  }, [target, reduced]);

  return reduced ? target : value;
}
