import { domAnimation, LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Loads only fades, slides and exits. Use `m` from "framer-motion/m" inside it, never `motion`, which brings in the whole library. */
export function MotionFeatures({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation} strict>{children}</LazyMotion>;
}
