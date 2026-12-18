"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { JourneyInput } from "@/components/3d/JourneyScene";
import { site, whatsappHref } from "@/lib/site";
import { smoothScrollTo } from "@/components/layout/SmoothScroll";

const JourneyScene = dynamic(() => import("@/components/3d/JourneyScene").then((m) => m.JourneyScene), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-b from-[#7f93b8] via-[#e7b48e] to-[#a88a5c]" />,
});

// kaydırma ilerlemesine göre yolculuk durakları
const STOPS = [
  { at: 0, label: "Niğde" },
  { at: 0.4, label: "Kapadokya" },
  { at: 0.68, label: "Erciyes" },
  { at: 0.92, label: "Kıyılar" },
];

export function JourneyHero() {
  const section = useRef<HTMLElement>(null);
  const input = useRef<JourneyInput>({ progress: 0, drag: 0 });
  const [active, setActive] = useState(true);
  const [stopIndex, setStopIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    input.current.progress = v;
    let idx = 0;
    STOPS.forEach((s, i) => {
      if (v >= s.at - 0.12) idx = i;
    });
    setStopIndex(idx);
  });

  // bölüm ekrandan çıkınca 3D çizimi durdur
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // sürükleme: yatay hareket kamerayı otobüsün etrafında çevirir, bırakınca yavaşça geri döner
  const dragState = useRef<{ x: number; base: number } | null>(null);
  useEffect(() => {
    let raf = 0;
    const relax = () => {
      if (!dragState.current) input.current.drag *= 0.96;
      raf = requestAnimationFrame(relax);
    };
    raf = requestAnimationFrame(relax);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scrollToStop = (at: number) => {
    const el = section.current;
    if (!el) return;
    smoothScrollTo(el.offsetTop + at * (el.offsetHeight - window.innerHeight));
  };

  return (
    <section ref={section} className="relative h-[430vh] md:h-[520vh]" aria-label="Tyana ile yolculuk">
      <div
        className="sticky top-0 h-[100svh] w-full cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing"
        onPointerDown={(e) => {
          dragState.current = { x: e.clientX, base: input.current.drag };
        }}
        onPointerMove={(e) => {
          const d = dragState.current;
          if (!d) return;
          const v = d.base + ((e.clientX - d.x) / window.innerWidth) * 2;
          input.current.drag = Math.max(-1, Math.min(1, v));
        }}
        onPointerUp={() => (dragState.current = null)}
        onPointerLeave={() => (dragState.current = null)}
        onPointerCancel={() => (dragState.current = null)}
      >
        <div className="absolute inset-0">
          <JourneyScene input={input} active={active} />
        </div>
        {/* yazılar okunsun diye hafif perde */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/35 to-transparent" />

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl items-center px-5 pt-20 sm:px-8">
          <div className="relative w-full max-w-xl">
            <Stage progress={scrollYProgress} range={[0, 0.1, 0.16]}>
              <p className="font-display text-sm font-semibold uppercase tracking-[0.35em] text-sun-400">
                {site.slogan}
              </p>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-white drop-shadow-lg sm:text-6xl">
                Türkiye&apos;yi Niğde&apos;den yola çıkarak keşfedin.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
                Kapadokya&apos;dan Karadeniz&apos;e, Mardin&apos;den Ege&apos;ye günübirlik ve konaklamalı turlar.
                Tyana&apos;nın su kemerlerinden yola çıkıyoruz.
              </p>
              <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                <Link href="/turlar" className="rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:scale-105 hover:bg-brand-700">
                  Turları İncele →
                </Link>
                <a
                  href={whatsappHref("Merhaba, turlarınız hakkında bilgi almak istiyorum.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/50 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-ink-900"
                >
                  WhatsApp&apos;tan Yazın
                </a>
              </div>
            </Stage>

            <Stage progress={scrollYProgress} range={[0.26, 0.32, 0.48, 0.54]}>
              <StopCard
                eyebrow="Günübirlik · İç Anadolu"
                title="Balon Seyirli Kapadokya"
                text="Gün doğarken yüzlerce balonun havalandığı Aşk Vadisi, peri bacaları ve Kaymaklı Yeraltı Şehri."
                href="/turlar/kapadokya"
              />
            </Stage>

            <Stage progress={scrollYProgress} range={[0.58, 0.63, 0.74, 0.79]}>
              <StopCard
                eyebrow="Her hafta sonu · Günübirlik"
                title="Erciyes'te Kar Keyfi"
                text="Kayak, snowboard, kızak ve zirveye teleferik — Cumartesi ve Pazar günleri Niğde'den hareket."
                href="/turlar/erciyes"
              />
            </Stage>

            <Stage progress={scrollYProgress} range={[0.84, 0.89, 1]}>
              <StopCard
                eyebrow="Konaklamalı turlar"
                title="Karadeniz'den Ege'ye"
                text="Uzungöl ve Batum'dan Cunda ve Pamukkale'ye; otel, kahvaltı ve akşam yemeği dahil programlar."
                href="/turlar?tip=konaklamali"
              />
            </Stage>
          </div>
        </div>

        {/* durak çubuğu */}
        {/* telefonda WhatsApp düğmesiyle çakışmasın diye biraz yukarıda */}
        <nav className="absolute bottom-24 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-black/35 p-1.5 backdrop-blur-md sm:bottom-8" aria-label="Yolculuk durakları">
          {STOPS.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => scrollToStop(s.at)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:px-4 sm:text-xs ${
                i === stopIndex ? "bg-white text-ink-900" : "text-white/80 hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <ScrollHint progress={scrollYProgress} />
      </div>
    </section>
  );
}

function Stage({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  /** 0..1 arasında, artan değerler (framer bunu tarayıcı animasyonuna çevirir — dışına taşmamalı) */
  range: number[];
  children: React.ReactNode;
}) {
  // ilk durak en baştan görünür, son durak sona kadar kalır
  const first = range[0] === 0;
  const last = range[range.length - 1] === 1;
  const op = first ? [1, 1, 0] : last ? [0, 1, 1] : [0, 1, 1, 0];
  const yy = first ? [0, 0, -40] : last ? [40, 0, 0] : [40, 0, 0, -40];
  const opacity = useTransform(progress, range, op);
  const y = useTransform(progress, range, yy);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  // dış kutu ortalar (translate), iç kutu framer ile kayar — ikisi aynı transform'u ezmesin
  return (
    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
      <motion.div style={{ opacity, y, visibility }}>{children}</motion.div>
    </div>
  );
}

function StopCard({ eyebrow, title, text, href }: { eyebrow: string; title: string; text: string; href: string }) {
  return (
    <div className="max-w-md rounded-3xl border border-white/20 bg-black/35 p-7 text-white shadow-2xl backdrop-blur-md">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sun-400">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">{text}</p>
      <Link
        href={href}
        className="pointer-events-auto mt-6 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink-900 transition hover:bg-brand-600 hover:text-white"
      >
        Detayları Gör →
      </Link>
    </div>
  );
}

function ScrollHint({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.05], [1, 0]);
  return (
    <motion.div style={{ opacity }} className="pointer-events-none absolute bottom-24 right-6 hidden flex-col items-center gap-2 text-white sm:flex">
      <div className="flex h-10 w-6 justify-center rounded-full border-2 border-white/80 pt-2">
        <span className="animate-scroll-dot h-2 w-1 rounded-full bg-white" />
      </div>
      <span className="text-[11px] font-semibold uppercase tracking-widest">Kaydırın — yola çıkalım</span>
      <span className="text-[11px] text-white/70">Sürükleyerek etrafa bakın</span>
    </motion.div>
  );
}
