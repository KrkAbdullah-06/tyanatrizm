"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { interiors, vehicles, type FleetPhoto } from "@/lib/fleet";
import { whatsappHref } from "@/lib/site";

/** Kart genişliği ekran boyuna göre (px) — 3D halka yarıçapı bundan hesaplanır. */
function useCardWidth() {
  const [w, setW] = useState(320);
  useEffect(() => {
    const f = () => setW(Math.round(Math.min(window.innerWidth * 0.56, window.innerHeight * 0.4, 360)));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return w;
}

// ---------------------------------------------------------------------------
// 1) Açılış: fareyle eğilen üç katmanlı fotoğraf yığını
// ---------------------------------------------------------------------------
function HeroStack() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 18 });

  const layers = [
    { p: vehicles[3].photo, x: "-38%", y: "6%", z: -160, r: -9 },
    { p: vehicles[2].photo, x: "38%", y: "4%", z: -120, r: 8 },
    { p: vehicles[0].photo, x: "0%", y: "0%", z: 40, r: 0 },
  ];

  return (
    <section
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink-950 pt-24"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {/* arka planda bulanık gece fotoğrafı */}
      <Image src="/images/filo/filo-gunbatimi.webp" alt="" fill priority sizes="100vw" className="scale-110 object-cover opacity-30 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-sun-400">Araçlarımız</p>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-white sm:text-6xl">
            Yolculuğun yarısı <span className="text-brand-500">konfor</span>.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
            Mercedes-Benz Tourismo ve Travego araçlarımızla Niğde&apos;den Türkiye&apos;nin dört bir yanına güvenle yol alıyoruz.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#filo" className="rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:scale-105 hover:bg-brand-700">
              Filoyu Gez ↓
            </a>
            <a
              href={whatsappHref("Merhaba, grup/araç kiralama hakkında bilgi almak istiyorum.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-ink-900"
            >
              Grup Teklifi Al
            </a>
          </div>
        </motion.div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-md [perspective:1200px]">
          <motion.div style={{ rotateX: rx, rotateY: ry }} className="absolute inset-0 [transform-style:preserve-3d]">
            {layers.map((l, i) => (
              <motion.div
                key={l.p.src}
                initial={{ opacity: 0, z: l.z - 300, rotateZ: l.r * 2 }}
                animate={{ opacity: 1, z: l.z, rotateZ: l.r }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.15, ease: [0.16, 1, 0.3, 1] }}
                style={{ x: l.x, y: l.y }}
                className="absolute inset-x-[18%] inset-y-0 overflow-hidden rounded-3xl shadow-2xl shadow-black/60 ring-1 ring-white/10"
              >
                <Image src={l.p.src} alt={l.p.alt} fill sizes="(max-width: 1024px) 60vw, 30vw" className="object-cover" priority={i === 2} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2) Filo: kaydırdıkça dönen 3D fotoğraf halkası
// ---------------------------------------------------------------------------
function RingCard({ i, n, rot, radius, w, photo, onOpen }: { i: number; n: number; rot: MotionValue<number>; radius: number; w: number; photo: FleetPhoto; onOpen: () => void }) {
  const base = (360 / n) * i;
  const transform = useTransform(rot, (r) => `rotateY(${base + r}deg) translateZ(${radius}px)`);
  // öne gelen kart parlak, arkadakiler kararır
  const facing = useTransform(rot, (r) => {
    const a = ((((base + r) % 360) + 540) % 360) - 180; // -180..180
    return Math.cos((a * Math.PI) / 180);
  });
  const filter = useTransform(facing, (f) => `brightness(${0.35 + Math.max(0, f) * 0.65})`);
  const opacity = useTransform(facing, (f) => (f < -0.2 ? 0.25 : 1));
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={photo.alt}
      style={{ transform, filter, opacity, width: w, height: w * 1.33, marginLeft: -w / 2, marginTop: (-w * 1.33) / 2 }}
      className="absolute left-1/2 top-1/2 overflow-hidden rounded-3xl shadow-2xl shadow-black/60 ring-1 ring-white/15 [backface-visibility:hidden]"
    >
      <Image src={photo.src} alt={photo.alt} fill sizes="360px" className="object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/10" />
    </motion.button>
  );
}

function FleetRing({ onOpen }: { onOpen: (src: string) => void }) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const n = vehicles.length;
  const step = 360 / n;
  // son karta kadar döner; yaylı takip ile yumuşak
  const raw = useTransform(scrollYProgress, [0.05, 0.95], [0, -(n - 1) * step]);
  const rot = useSpring(raw, { stiffness: 90, damping: 22, mass: 0.6 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(raw, "change", (r) => setActive(Math.min(n - 1, Math.max(0, Math.round(-r / step)))));

  const w = useCardWidth();
  const radius = Math.round(((w / 2) / Math.tan(Math.PI / n)) * 1.18);
  const tilt = useTransform(scrollYProgress, [0, 0.5, 1], [-8, -4, -8]);
  const v = vehicles[active];

  return (
    <section ref={section} id="filo" className="relative h-[480vh] bg-ink-950">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        {/* sahne ışığı */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(225,6,0,0.18),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-5 pt-24 sm:px-8">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-sun-400">Filomuz</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">Her yolculuğa uygun araç</h2>
        </div>

        <div className="relative flex-1 [perspective:1600px]">
          <motion.div style={{ rotateX: tilt }} className="absolute inset-0 [transform-style:preserve-3d]">
            <div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `translateZ(${-radius}px)` }}>
              {vehicles.map((veh, i) => (
                <RingCard key={veh.photo.src} i={i} n={n} rot={rot} radius={radius} w={w} photo={veh.photo} onOpen={() => onOpen(veh.photo.src)} />
              ))}
            </div>
          </motion.div>
        </div>

        <div className="relative mx-auto mb-8 w-full max-w-7xl px-5 sm:px-8">
          <div className="flex items-end justify-between gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                transition={{ duration: 0.45 }}
                className="max-w-lg"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-500">{v.tag}</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">{v.model}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75 sm:text-base">{v.text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="hidden shrink-0 items-center gap-2 sm:flex" aria-hidden>
              {vehicles.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-brand-500" : "w-3 bg-white/25"}`} />
              ))}
              <span className="ml-3 font-display text-sm font-bold tabular-nums text-white/60">
                {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3) İç mekân: fotoğraflar derinlikten ekrana doğru akar
// ---------------------------------------------------------------------------
function DepthPhoto({ i, n, progress, photo, onOpen }: { i: number; n: number; progress: MotionValue<number>; photo: FleetPhoto; onOpen: () => void }) {
  const seg = 1 / n;
  const s = i * seg;
  const pts = [Math.max(0, s - seg * 0.6), s + seg * 0.35, s + seg * 0.75, Math.min(1, s + seg * 1.25)];
  const z = useTransform(progress, pts, [-1400, 0, 0, 700]);
  const opacity = useTransform(progress, pts, [0, 1, 1, 0]);
  const rotateY = useTransform(progress, pts, [i % 2 ? 28 : -28, 0, 0, i % 2 ? -12 : 12]);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const landscape = photo.w > photo.h;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={photo.alt}
      style={{ z, opacity, rotateY, visibility }}
      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl shadow-2xl shadow-black/70 ring-1 ring-white/10 ${
        landscape ? "aspect-[4/3] w-[86vw] max-w-3xl" : "aspect-[3/4] h-[62svh] max-h-[640px]"
      }`}
    >
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 90vw, 50vw" className="object-cover" />
    </motion.button>
  );
}

function InteriorTunnel({ onOpen }: { onOpen: (src: string) => void }) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const titleOpacity = useTransform(scrollYProgress, [0, 0.08, 0.92, 1], [0, 1, 1, 0]);
  return (
    <section ref={section} className="relative h-[420vh] bg-gradient-to-b from-ink-950 via-[#1d0b08] to-ink-950">
      <div className="sticky top-0 h-[100svh] overflow-hidden [perspective:1000px]">
        <motion.div style={{ opacity: titleOpacity }} className="pointer-events-none absolute inset-x-0 top-24 z-10 text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-sun-400">İç mekân</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">Koltuğunuza yerleşin</h2>
        </motion.div>
        <div className="absolute inset-0 top-16 [transform-style:preserve-3d]">
          {interiors.map((p, i) => (
            <DepthPhoto key={p.src} i={i} n={interiors.length} progress={scrollYProgress} photo={p} onOpen={() => onOpen(p.src)} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 4) Büyütme penceresi
// ---------------------------------------------------------------------------
const ALL: FleetPhoto[] = [...vehicles.map((v) => v.photo), ...interiors];

function Lightbox({ index, setIndex }: { index: number | null; setIndex: (i: number | null) => void }) {
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((index + 1) % ALL.length);
      if (e.key === "ArrowLeft") setIndex((index - 1 + ALL.length) % ALL.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, setIndex]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 [perspective:1400px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={ALL[index].alt}
        >
          <motion.div
            key={index}
            initial={{ rotateY: -25, scale: 0.85, opacity: 0 }}
            animate={{ rotateY: 0, scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-[82vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image src={ALL[index].src} alt={ALL[index].alt} fill sizes="100vw" className="object-contain" />
          </motion.div>
          <p className="absolute bottom-6 left-1/2 w-[80vw] -translate-x-1/2 text-center text-sm text-white/80">{ALL[index].alt}</p>
          <button type="button" aria-label="Kapat" onClick={() => setIndex(null)} className="absolute right-5 top-5 h-11 w-11 rounded-full bg-white/10 text-2xl text-white hover:bg-white/20">×</button>
          <button type="button" aria-label="Önceki" onClick={(e) => { e.stopPropagation(); setIndex((index - 1 + ALL.length) % ALL.length); }} className="absolute left-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-2xl text-white hover:bg-white/20">‹</button>
          <button type="button" aria-label="Sonraki" onClick={(e) => { e.stopPropagation(); setIndex((index + 1) % ALL.length); }} className="absolute right-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-2xl text-white hover:bg-white/20">›</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// 5) Tüm fotoğraflar: eğilen kartlar
// ---------------------------------------------------------------------------
function TiltCard({ photo, i, onOpen }: { photo: FleetPhoto; i: number; onOpen: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(my, { stiffness: 200, damping: 20 });
  const ry = useSpring(mx, { stiffness: 200, damping: 20 });
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 40, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((((e.clientX - r.left) / r.width) * 2 - 1) * 8);
        my.set((((e.clientY - r.top) / r.height) * 2 - 1) * -8);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl shadow-lg"
      aria-label={photo.alt}
    >
      <Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="(max-width: 640px) 50vw, 33vw" className="h-auto w-full transition duration-700 group-hover:scale-105" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">
        {photo.alt}
      </span>
    </motion.button>
  );
}

export function FleetShowcase() {
  const [open, setOpen] = useState<number | null>(null);
  const openSrc = (src: string) => setOpen(ALL.findIndex((p) => p.src === src));

  return (
    <>
      <HeroStack />
      <FleetRing onOpen={openSrc} />
      <InteriorTunnel onOpen={openSrc} />

      <section className="bg-sand-50 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { t: "Mercedes-Benz araçlar", d: "Tourismo ve Travego modelleriyle uzun yolda güvenli ve sessiz yolculuk." },
              { t: "Konforlu kabin", d: "Geniş camlar, perdeler, tavan aydınlatması ve rahat koltuklar." },
              { t: "TÜRSAB belgeli", d: "Sinan Koç Turizm Seyahat Acentası güvencesiyle, belgeli ve sigortalı turlar." },
            ].map((f, i) => (
              <motion.div
                key={f.t}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className="rounded-3xl border border-ink-900/5 bg-white p-7 shadow-sm"
              >
                <span className="font-display text-sm font-bold text-brand-600">0{i + 1}</span>
                <h3 className="mt-2 font-display text-xl font-bold text-ink-900">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{f.d}</p>
              </motion.div>
            ))}
          </div>

          <h2 className="mt-20 font-display text-3xl font-bold text-ink-900 sm:text-4xl">Tüm fotoğraflar</h2>
          <div className="mt-8 columns-2 gap-4 sm:columns-3">
            {ALL.map((p, i) => (
              <TiltCard key={p.src} photo={p} i={i} onOpen={() => setOpen(i)} />
            ))}
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Grubunuz için araç mı lazım?</h2>
              <p className="mt-2 text-white/75">Okul, kurum ve dernek gezileri için tarih ve kişi sayısını yazın, size özel teklif hazırlayalım.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappHref("Merhaba, grup gezisi için araç/tur teklifi almak istiyorum.")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold transition hover:bg-brand-700"
              >
                WhatsApp&apos;tan Yazın
              </a>
              <Link href="/turlar" className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold transition hover:bg-white hover:text-ink-900">
                Turlarımız
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Lightbox index={open} setIndex={setOpen} />
    </>
  );
}
