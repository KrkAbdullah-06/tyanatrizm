import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";
import { site, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: `Niğde Tyana Turizm iletişim: ${site.phones.join(" · ")} · ${site.email} · ${site.address}`,
  alternates: { canonical: "/iletisim" },
};

export default function ContactPage() {
  const mapQuery = encodeURIComponent("Nahita Center İş Merkezi, Emin Erişirgil Bulvarı, Niğde");
  return (
    <>
      <PageHeader eyebrow="İletişim" title="Bizimle iletişime geçin" text="Tur tarihleri, fiyatlar ve rezervasyon için yazın ya da arayın." image="/images/bg-arakli.webp" />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <div className="rounded-[2rem] bg-white p-7 shadow-xl shadow-ink-900/5 ring-1 ring-ink-900/5 sm:p-10">
            <h2 className="font-display text-2xl font-bold text-ink-950">Mesaj gönderin</h2>
            <p className="mt-2 text-sm text-ink-600">Formu doldurun; mesajınız WhatsApp üzerinden bize ulaşsın.</p>
            <ContactForm />
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-4">
            {site.phones.map((p, i) => (
              <a key={p} href={telHref(p)} className="flex items-center justify-between rounded-3xl bg-ink-950 p-6 text-white transition hover:bg-brand-600">
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-white/60">Telefon {i + 1}</span>
                  <span className="mt-1 block font-display text-2xl font-bold">{p}</span>
                </span>
                <span aria-hidden className="text-2xl">→</span>
              </a>
            ))}
            <a href={`mailto:${site.email}`} className="block rounded-3xl bg-white p-6 ring-1 ring-ink-900/5 transition hover:ring-brand-600">
              <span className="block text-xs font-semibold uppercase tracking-widest text-ink-400">E-posta</span>
              <span className="mt-1 block font-display text-xl font-bold text-ink-900">{site.email}</span>
            </a>
            <div className="rounded-3xl bg-white p-6 ring-1 ring-ink-900/5">
              <span className="block text-xs font-semibold uppercase tracking-widest text-ink-400">Adres</span>
              <span className="mt-1 block font-semibold text-ink-900">{site.address}</span>
            </div>
            <div className="overflow-hidden rounded-3xl ring-1 ring-ink-900/5">
              <iframe
                title="Niğde Tyana Turizm konum"
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                className="h-72 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
