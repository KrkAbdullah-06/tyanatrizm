"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

declare global {
  interface Window {
    tyanaLenis?: Lenis;
  }
}

/**
 * Akıcı kaydırma (fare tekerleği adım adım zıplamasın, 3D yolculuk yağ gibi aksın).
 * Dokunmatik ekranlarda telefonun kendi kaydırması kalır — en doğal ve hızlısı o.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.9 });
    window.tyanaLenis = lenis;
    return () => {
      lenis.destroy();
      window.tyanaLenis = undefined;
    };
  }, []);
  return null;
}

/** Sayfada bir noktaya yumuşakça git (Lenis varsa onunla). */
export function smoothScrollTo(top: number) {
  if (window.tyanaLenis) window.tyanaLenis.scrollTo(top, { duration: 1.6 });
  else window.scrollTo({ top, behavior: "smooth" });
}
