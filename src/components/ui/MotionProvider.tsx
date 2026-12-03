"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

export interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Root provider Motion.
 * `reducedMotion="user"` menghormati pengaturan prefers-reduced-motion perangkat.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
