"use client";

import { MotionConfig } from "framer-motion";

/* Toutes les animations Framer Motion suivent le réglage système
   « réduire les animations » : les déplacements sont supprimés, les fondus restent. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
