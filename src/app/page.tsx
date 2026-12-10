import Image from "next/image";
import Link from "next/link";
import { JourneyHero } from "@/components/home/JourneyHero";
import { TourCard } from "@/components/tours/TourCard";
import { Reveal } from "@/components/ui/Reveal";
import { site, telHref, whatsappHref } from "@/lib/site";
import { tours } from "@/lib/tours";

const PLACES = ["Kapadokya", "Erciyes", "Mardin", "Midyat", "Göbeklitepe", "Uzungöl", "Ayder", "Batum", "Safranbolu", "Amasra", "Büyükada", "Galata", "Cunda", "Alaçatı", "Efes", "Pamukkale"];

const WHY = [
  { title: "TÜRSAB belgeli", text: `${site.tursabNo} belge numaralı ${site.legalName}.` },
  { title: "Niğde çıkışlı", text: "Tüm turlarımız Niğde'deki ofisimizin önünden hareket eder." },
  { title: "Profesyonel rehber", text: "Her rotada bölgeyi anlatan deneyimli rehberlerimiz yanınızda." },
  { title: "Sigortalı yolculuk", text: "1618 sayılı kanuna göre zorunlu seyahat sigortası her turda dahil." },
];

export default function Home() {
  const daily = tours.filter((t) => t.type === "gunubirlik");
  const stay = tours.filter((t) => t.type === "konaklamali");

  return (
    <>
      <JourneyHero />

      {/* kayan duraklar şeridi */}
      <div className="overflow-hidden border-y border-ink-900/5 bg-brand-600 py-4 text-white">
        <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-lg font-semibold">
          {[...PLACES, ...PLACES].map((p, i) => (
            <span key={i} className="flex items-center gap-10">
              {p} <span className="text-white/50">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Turlarımız</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-2xl font-display text-4xl font-bold tracking-tight text-ink-950 sm:text-5xl">
              Bir günlük kaçamaktan uzun rotalara.
            </h2>
            <Link href="/turlar" className="rounded-full border border-ink-900/15 px-6 py-3 text-sm font-bold text-ink-900 transition hover:border-brand-600 hover:bg-brand-600 hover:text-white">
              Tüm turlar →
            </Link>
          </div>
        </Reveal>

        <Reveal className="mt-14">
          <h3 className="font-display text-xl font-bold text-ink-900">
            Günübirlik turlar <span className="ml-2 text-sm font-medium text-ink-400">{daily.length} rota</span>
          </h3>
        </Reveal>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {daily.map((t, i) => (
            <Reveal key={t.slug} delay={i * 0.08}>
              <TourCard tour={t} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16">
          <h3 className="font-display text-xl font-bold text-ink-900">
            Konaklamalı turlar <span className="ml-2 text-sm font-medium text-ink-400">{stay.length} rota</span>
          </h3>
        </Reveal>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stay.map((t, i) => (
            <Reveal key={t.slug} delay={i * 0.08}>
              <TourCard tour={t} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* görsel bant */}
      <section className="relative overflow-hidden">
        <Image src="/images/bg-taryn.webp" alt="Kapadokya'da gün doğumunda sıcak hava balonları" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/60 to-ink-950/20" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-sun-400">Neden Tyana?</p>
            <h2 className="mt-3 font-display text-4xl font-bold text-white sm:text-5xl">
              2022&apos;den bu yana her yolculukta yeni bir hikâye.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/80">
              Misafir memnuniyetini en üst düzeyde tutan hizmet anlayışımızla, Türkiye&apos;nin en gözde rotalarını
              Niğde&apos;den yola çıkarak sizinle buluşturuyoruz.
            </p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.08}>
                <div className="h-full rounded-3xl border border-white/15 bg-white/10 p-6 text-white backdrop-blur-md">
                  <p className="font-display text-lg font-bold">{w.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* iletişim çağrısı */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-ink-950 px-8 py-14 text-center sm:px-16">
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-sun-500/30 blur-3xl" />
            <h2 className="relative font-display text-3xl font-bold text-white sm:text-5xl">Bir sonraki rotanız neresi?</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-white/75">
              Tur tarihleri, fiyatlar ve rezervasyon için bizi arayın ya da WhatsApp&apos;tan yazın.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <a href={whatsappHref("Merhaba, tur rezervasyonu hakkında bilgi almak istiyorum.")} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25d366] px-7 py-3.5 text-sm font-bold text-white transition hover:scale-105">
                WhatsApp&apos;tan Yazın
              </a>
              <a href={telHref(site.phones[0])} className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-ink-900 transition hover:scale-105">
                {site.phones[0]}
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
