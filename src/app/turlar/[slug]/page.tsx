import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { RouteLine } from "@/components/tours/RouteLine";
import { TourCard } from "@/components/tours/TourCard";
import { cancelPolicy, generalInfo, getTour, TOUR_TYPE_LABEL, tours } from "@/lib/tours";
import { site, telHref, whatsappHref } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/turlar/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) return {};
  return {
    title: `${tour.title} – Niğde Çıkışlı`,
    description: tour.summary,
    alternates: { canonical: `/turlar/${tour.slug}` },
    openGraph: { images: [tour.cover] },
  };
}

export default async function TourPage({ params }: PageProps<"/turlar/[slug]">) {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) notFound();

  const others = tours.filter((t) => t.slug !== tour.slug).slice(0, 4);
  const waText = `Merhaba, "${tour.title}" hakkında bilgi ve rezervasyon için yazıyorum.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    touristType: TOUR_TYPE_LABEL[tour.type],
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.stops.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s })),
    },
    provider: { "@type": "TravelAgency", name: site.name, telephone: site.phones[0], url: site.url },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative flex min-h-[78vh] items-end overflow-hidden pt-28">
        <Image src={tour.gallery[0] ?? tour.cover} alt={tour.title} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-ink-950/10" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 sm:px-8">
          <Link href="/turlar" className="text-sm font-semibold text-white/75 hover:text-white">← Tüm turlar</Link>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${tour.type === "gunubirlik" ? "bg-sun-400 text-ink-900" : "bg-brand-600 text-white"}`}>
              {TOUR_TYPE_LABEL[tour.type]}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">{tour.duration}</span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">{tour.region}</span>
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">{tour.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{tour.summary}</p>
        </div>
      </section>

      <RouteLine stops={tour.stops} />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-ink-950">Tur Programı</h2>
          </Reveal>
          <ol className="relative mt-8 space-y-6 border-l-2 border-dashed border-brand-600/30 pl-8">
            {tour.days.map((d, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <li className="relative rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink-900/5 sm:p-8">
                  <span className="absolute -left-[3.05rem] top-6 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-display text-sm font-bold text-white ring-4 ring-sand-50">
                    {i + 1}
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink-900">{d.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-600">{d.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl bg-emerald-50 p-7 ring-1 ring-emerald-900/10">
                <h3 className="font-display text-lg font-bold text-emerald-900">Fiyata dahil olanlar</h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.included.map((x) => (
                    <li key={x} className="flex gap-3 text-sm text-emerald-950">
                      <span className="mt-0.5 text-emerald-600">✓</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="h-full rounded-3xl bg-brand-50 p-7 ring-1 ring-brand-700/10">
                <h3 className="font-display text-lg font-bold text-brand-700">Fiyata dahil olmayanlar</h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.excluded.map((x) => (
                    <li key={x} className="flex gap-3 text-sm text-ink-900">
                      <span className="mt-0.5 text-brand-600">✕</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {tour.notes && (
            <Reveal className="mt-6">
              <div className="rounded-3xl bg-sun-400/15 p-7 ring-1 ring-sun-500/20">
                <h3 className="font-display text-lg font-bold text-ink-900">Bilinmesi gerekenler</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-800">
                  {tour.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}

          {tour.gallery.length > 1 && (
            <div className="mt-12">
              <h2 className="font-display text-2xl font-bold text-ink-950">Fotoğraflar</h2>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {tour.gallery.map((src, i) => (
                  <Reveal key={src} delay={i * 0.05}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                      <Image src={src} alt={`${tour.shortTitle} fotoğraf ${i + 1}`} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-700 hover:scale-110" />
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12 space-y-3">
            <details className="group rounded-2xl bg-white p-6 ring-1 ring-ink-900/5">
              <summary className="cursor-pointer list-none font-display font-bold text-ink-900">
                <span className="flex items-center justify-between">
                  Tüm turlar için genel bilgiler <span className="transition group-open:rotate-45">＋</span>
                </span>
              </summary>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-600">
                {generalInfo.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ol>
            </details>
            <details className="group rounded-2xl bg-white p-6 ring-1 ring-ink-900/5">
              <summary className="cursor-pointer list-none font-display font-bold text-ink-900">
                <span className="flex items-center justify-between">
                  İptal ve iade politikası <span className="transition group-open:rotate-45">＋</span>
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-ink-600">{cancelPolicy}</p>
            </details>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl bg-ink-950 p-7 text-white shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sun-400">Rezervasyon</p>
            <p className="mt-3 font-display text-2xl font-bold">{tour.shortTitle}</p>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <dt className="text-white/60">Süre</dt>
                <dd className="text-right font-semibold">{tour.duration}</dd>
              </div>
              {tour.accommodation && (
                <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                  <dt className="text-white/60">Konaklama</dt>
                  <dd className="text-right font-semibold">{tour.accommodation}</dd>
                </div>
              )}
              {tour.schedule && (
                <div className="flex justify-between gap-4 border-b border-white/10 pb-3">
                  <dt className="text-white/60">Hareket</dt>
                  <dd className="text-right font-semibold">{tour.schedule}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-white/60">Kalkış</dt>
                <dd className="text-right font-semibold">Niğde</dd>
              </div>
            </dl>
            <p className="mt-5 text-sm text-white/70">Tarih ve fiyat bilgisi için bize ulaşın.</p>
            <a href={whatsappHref(waText)} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center justify-center rounded-full bg-[#25d366] px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110">
              WhatsApp ile Bilgi Al
            </a>
            <a href={telHref(site.phones[0])} className="mt-3 flex items-center justify-center rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink-900 transition hover:bg-sand-100">
              Ara: {site.phones[0]}
            </a>
          </div>
        </aside>
      </section>

      <section className="bg-sand-100 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-bold text-ink-950">Diğer turlarımız</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((t) => (
              <TourCard key={t.slug} tour={t} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
