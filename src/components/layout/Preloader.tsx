"use client";

import { useEffect, useState } from "react";

/**
 * Açılış ekranı: gün batımı renklerinde logo, akan yol çizgisi ve yüklenme çubuğu.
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
      className={`preloader fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#5d6f93_0%,#c99b86_55%,#e7b48e_78%,#9b7a52_100%)] transition-[opacity,transform] duration-700 ease-out ${
        done ? "pointer-events-none -translate-y-full opacity-0" : ""
      }`}
    >
      {/* ufukta güneş parıltısı */}
      <div className="absolute inset-x-0 top-[48%] h-40 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,224,170,0.75),transparent_65%)]" />

      <div className="relative flex flex-col items-center">
        <div className="pl-shine relative rounded-2xl bg-white/90 px-6 py-4 shadow-2xl shadow-black/20 backdrop-blur">
          {/* eslint-disable-next-line @next/next/no-img-element -- açılış ekranı: optimizasyon beklemeden hemen görünsün */}
          <img src="/images/logo.webp" alt="Niğde Tyana Turizm" width={640} height={248} className="h-14 w-auto sm:h-16" />
        </div>
        <div className="pl-road mt-6" aria-hidden />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.35em] text-white/90">Yolculuk hazırlanıyor</p>
        <div className="mt-4 h-1 w-56 overflow-hidden rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-display text-sm font-bold tabular-nums text-white/80">%{pct}</p>
      </div>
    </div>
  );
}