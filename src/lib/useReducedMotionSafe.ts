import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";

// Preferensi gerak baru terbaca di browser. Saat hydration (dan di server) nilainya false, supaya HTML server dan render klien sama.
const noopSubscribe = () => () => {};

export function useReducedMotionSafe(): boolean {
  const reduced = useReducedMotion();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return mounted && reduced === true;
}
