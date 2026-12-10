import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { TourCard } from "@/components/tours/TourCard";
import { tours, type TourType } from "@/lib/tours";

export const metadata: Metadata = {
  title: "Turlarımız",
  description:
    "Niğde çıkışlı günübirlik (Kapadokya, Erciyes, Mardin–Midyat) ve konaklamalı (Doğu ve Batı Karadeniz, GAP, İstanbul Adalar, Ege) turlarımız.",
  alternates: { canonical: "/turlar" },
};

const FILTERS: { key: TourType | "hepsi"; label: string }[] = [
  { key: "hepsi", label: "Tüm Turlar" },
  { key: "gunubirlik", label: "Günübirlik" },
  { key: "konaklamali", label: "Konaklamalı" },
];

export default async function ToursPage({ searchParams }: PageProps<"/turlar">) {
  const { tip } = await searchParams;
  const active = tip === "gunubirlik" || tip === "konaklamali" ? tip : "hepsi";
  const list = active === "hepsi" ? tours : tours.filter((t) => t.type === active);

  return (
    <>
      <PageHeader
        eyebrow="Turlarımız"
        title="Niğde'den Türkiye'nin dört bir yanına"
        text="Günübirlik kaçamaklardan otel konaklamalı uzun rotalara kadar tüm programlarımız."
        image="/images/g-uzungol.webp"
      />
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tur tipi">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={f.key === "hepsi" ? "/turlar" : `/turlar?tip=${f.key}`}
              scroll={false}
              role="tab"
              aria-selected={active === f.key}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                active === f.key ? "bg-ink-900 text-white" : "bg-white text-ink-800 shadow-sm hover:bg-sand-100"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((t, i) => (
            <Reveal key={t.slug} delay={(i % 4) * 0.06}>
              <TourCard tour={t} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
