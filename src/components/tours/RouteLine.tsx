"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Turun durakları — sayfa kaydıkça küçük otobüs rota çizgisinde ilerler. */
export function RouteLine({ stops }: { stops: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 30%"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="border-b border-ink-900/5 bg-white">
      <div ref={ref} className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-400">Rota</p>
        <div className="mt-6 overflow-x-auto pb-2">
          {/* her durağa en az ~96px — dar ekranda yazılar çakışmasın, yana kaydırılabilir */}
          <div className="relative px-3" style={{ minWidth: `max(100%, ${stops.length * 96}px)` }}>
            <div className="absolute left-3 right-3 top-[18px] h-1 rounded-full bg-sand-200" />
            <motion.div style={{ width: fill }} className="absolute left-3 top-[18px] h-1 max-w-[calc(100%-1.5rem)] rounded-full bg-brand-600" />
            <div className="absolute left-3 right-3 top-0">
              <motion.div style={{ left }} className="absolute -top-1 -translate-x-1/2 -scale-x-100 text-2xl" aria-hidden>
                🚌
              </motion.div>
            </div>
            <ol className="relative flex justify-between pt-9">
              {stops.map((s) => (
                <li key={s} className="flex w-0 flex-1 flex-col items-center text-center first:items-start first:text-left last:items-end last:text-right">
                  <span className="-mt-[22px] h-3 w-3 rounded-full border-2 border-brand-600 bg-white" />
                  <span className="mt-3 px-1 text-xs font-semibold leading-snug text-ink-800 sm:text-sm">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
