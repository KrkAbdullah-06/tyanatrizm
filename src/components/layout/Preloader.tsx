"use client";

import { useEffect, useState } from "react";

/**
 * Açılış ekranı: CSS 3D ile dönen Tyana otobüsü + yüklenme çubuğu.
 * Anasayfada 3D sahne ilk kareyi çizince, diğer sayfalarda sayfa yüklenince kapanır.
 * JS çalışmasa bile CSS ile 9 sn sonra kendiliğinden kaybolur (asla takılı kalmaz).
 */
export function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const home = window.location.pathname === "/";
    const start = performance.now();
    let finished = false;
    let raf = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      setPct(100);
      // çubuk dolsun, sonra perde kalksın
      setTimeout(() => setDone(true), 280);
      setTimeout(() => setGone(true), 1100);
    };

    // gerçek bir ilerleme yok — zamanla %90'a yaklaşan yumuşak eğri, hazır olunca %100
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      if (!finished) setPct(Math.round(90 * (1 - Math.exp(-t * 1.4))));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onLoad = () => {
      if (!home) setTimeout(finish, 250);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    const onScene = () => finish();
    if (home) {
      if (document.documentElement.dataset.sceneReady) setTimeout(finish, 0);
      window.addEventListener("tyana:scene-ready", onScene, { once: true });
    }
    // 3D açılmazsa (çok eski cihaz) siteyi bekletme
    const safety = setTimeout(finish, home ? 7000 : 2500);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("tyana:scene-ready", onScene);
    };
  }, []);

  // kapanınca kaydırmayı serbest bırak
  useEffect(() => {
    document.documentElement.classList.toggle("is-loading", !done);
  }, [done]);

  if (gone) return null;

  return (
    <div
      aria-hidden={done}
      role="status"
      aria-label="Sayfa yükleniyor"
      className={`preloader fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#fde3c4_0%,#f5c896_45%,#e7a46d_100%)] transition-[opacity,transform] duration-700 ease-out ${
        done ? "pointer-events-none -translate-y-full opacity-0" : ""
      }`}
    >
      {/* uzakta dağ silueti */}
      <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full text-[#c97b4a]/40" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden>
        <path d="M0 100 L0 70 L60 45 L95 60 L150 20 L175 30 L200 12 L235 40 L290 35 L340 55 L400 40 L400 100Z" fill="currentColor" />
      </svg>

      <div className="relative" style={{ perspective: "900px" }}>
        {/* dönen sahne: yol + otobüs */}
        <div className="pl-scene">
          <div className="pl-road" />
          <div className="pl-bus">
            <div className="pl-face pl-left">
              <span className="pl-windows" />
              <span className="pl-logo">TYANA</span>
              <span className="pl-stripe" />
            </div>
            <div className="pl-face pl-right">
              <span className="pl-windows" />
              <span className="pl-logo">TYANA</span>
              <span className="pl-stripe" />
            </div>
            <div className="pl-face pl-front">
              <span className="pl-wind" />
              <span className="pl-lamp pl-l" />
              <span className="pl-lamp pl-r" />
            </div>
            <div className="pl-face pl-back">
              <span className="pl-tail pl-l" />
              <span className="pl-tail pl-r" />
            </div>
            <div className="pl-face pl-top" />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`pl-wheel pl-w${i}`} />
            ))}
          </div>
        </div>
      </div>

      <p className="relative mt-32 font-display text-2xl font-extrabold tracking-[0.3em] text-[#e10600] drop-shadow-sm">
        TYANA
      </p>
      <p className="relative mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-ink-900/70">
        Yolculuk hazırlanıyor
      </p>
      <div className="relative mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-white/50">
        <div className="h-full rounded-full bg-[#e10600] transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <p className="relative mt-2 font-display text-sm font-bold tabular-nums text-ink-900/70">%{pct}</p>
    </div>
  );
}
