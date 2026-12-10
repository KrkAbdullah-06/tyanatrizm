import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import { tours } from "@/lib/tours";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "2022'de kurulan Niğde Tyana Turizm (TÜRSAB 17040, Sinan Koç Turizm Seyahat Acentası), Niğde çıkışlı turlarla misafirlerine unutulmaz seyahat deneyimleri sunar.",
  alternates: { canonical: "/hakkimizda" },
};

const STATS = [
  { value: "2022", label: "Kuruluş yılı" },
  { value: String(tours.length), label: "Farklı rota" },
  { value: site.tursabNo, label: "TÜRSAB belge no" },
  { value: "7", label: "Bölge" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Hakkımızda" title="Her seyahatte yeni bir hikâye" image="/images/g-hakkimizda1.webp" />

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Niğde Tyana Turizm</p>
          <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">Keşfet, hayal et, yaşa!</h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink-600">
            <p>
              2022 yılında turizm sektörüne güçlü bir adım atan Niğde Tyana Turizm, kurulduğu günden bu yana misafirlerine
              unutulmaz seyahat deneyimleri sunmayı ilke edinmiştir. Türkiye&apos;nin en gözde destinasyonlarına
              düzenlediğimiz turlarla gezginlerimizi eşsiz coğrafyalarla buluşturuyor, her seyahatte yeni hikâyeler
              yazmalarını sağlıyoruz.
            </p>
            <p>
              Yola çıktığımız ilk günden itibaren misafir memnuniyetini en üst düzeyde tutarak, kaliteli hizmet anlayışımızla
              fark yaratmayı başardık. Ege, Doğu ve Batı Karadeniz, Erciyes, Kapadokya, İstanbul Adalar, Mardin–Midyat ve
              GAP turlarımızla Türkiye&apos;nin dört bir yanındaki doğal ve tarihi güzellikleri keşfetme fırsatı sunuyoruz.
            </p>
            <p>
              Adımızı, Niğde&apos;nin Kemerhisar beldesindeki antik Tyana kentinden ve onun Roma dönemi su kemerlerinden
              alıyoruz — logomuzdaki kemerler de oradan geliyor.
            </p>
          </div>
          <Link href="/turlar" className="mt-8 inline-flex rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700">
            Turlarımızı inceleyin →
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl">
              <Image src="/images/g-hakkimizda2.webp" alt="Mardin" fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-8 -left-6 w-48 overflow-hidden rounded-3xl border-4 border-sand-50 shadow-xl sm:w-60">
              <div className="relative aspect-square">
                <Image src="/images/cover-kapadokya.webp" alt="Kapadokya" fill sizes="240px" className="object-cover" />
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="bg-ink-950 py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 text-center sm:px-8 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <p className="font-display text-5xl font-extrabold text-white">{s.value}</p>
              <p className="mt-2 text-sm font-semibold uppercase tracking-widest text-sun-400">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
