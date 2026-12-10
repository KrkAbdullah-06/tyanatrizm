"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { TOUR_TYPE_LABEL, type Tour } from "@/lib/tours";

/** Fareyle eğilen 3D kart (dokunmatik ekranda düz kalır). */
export function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 200, damping: 18 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.7), transparent 55%)`,
  );
  const imgX = useTransform(mx, [-0.5, 0.5], [12, -12]);
  const imgY = useTransform(my, [-0.5, 0.5], [12, -12]);

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="group relative">
        <Link
          ref={ref}
          href={`/turlar/${tour.slug}`}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || !ref.current) return;
            const r = ref.current.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width - 0.5);
            my.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onPointerLeave={() => {
            mx.set(0);
            my.set(0);
          }}
          className="relative block aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-ink-900 shadow-xl shadow-ink-900/15"
        >
          <motion.div style={{ x: imgX, y: imgY, scale: 1.12 }} className="absolute inset-0">
            <Image
              src={tour.cover}
              alt={tour.title}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
              priority={priority}
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: glare }}
          />
          <div className="absolute left-4 top-4 flex gap-2" style={{ transform: "translateZ(40px)" }}>
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${tour.type === "gunubirlik" ? "bg-sun-400 text-ink-900" : "bg-brand-600 text-white"}`}>
              {TOUR_TYPE_LABEL[tour.type]}
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-6" style={{ transform: "translateZ(50px)" }}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sun-400">{tour.region}</p>
            <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-white">{tour.shortTitle}</h3>
            <p className="mt-2 text-sm text-white/80">{tour.duration}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-white transition group-hover:gap-2.5">
              Programı Gör <span aria-hidden>→</span>
            </span>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
