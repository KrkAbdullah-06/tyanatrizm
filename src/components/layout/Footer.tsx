import Image from "next/image";
import Link from "next/link";
import { nav, site, telHref, whatsappHref } from "@/lib/site";
import { tours } from "@/lib/tours";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink-950 text-sand-100">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand-600/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-block rounded-2xl bg-white px-4 py-3">
            <Image src="/images/logo.webp" alt={site.name} width={640} height={248} className="h-12 w-auto" />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-sand-200/80">
            2022&apos;den bu yana Niğde çıkışlı günübirlik ve konaklamalı turlarla Türkiye&apos;nin dört bir yanını keşfediyoruz.
          </p>
          <a href={site.tursabUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white px-3 py-2">
            <Image src="/images/tursab.png" alt="TÜRSAB belge doğrulama" width={160} height={60} className="h-9 w-auto" />
            <span className="text-xs font-semibold text-ink-900">
              Belge No: {site.tursabNo}
              <br />
              <span className="font-normal text-ink-600">{site.legalName}</span>
            </span>
          </a>
        </div>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-sun-400">Sayfalar</p>
          <ul className="mt-5 space-y-3 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-sand-200/80 transition hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-sun-400">Turlarımız</p>
          <ul className="mt-5 space-y-3 text-sm">
            {tours.map((t) => (
              <li key={t.slug}>
                <Link href={`/turlar/${t.slug}`} className="text-sand-200/80 transition hover:text-white">
                  {t.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-sun-400">İletişim</p>
          <ul className="mt-5 space-y-3 text-sm text-sand-200/80">
            {site.phones.map((p) => (
              <li key={p}>
                <a href={telHref(p)} className="transition hover:text-white">{p}</a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="transition hover:text-white">{site.email}</a>
            </li>
            <li className="leading-relaxed">{site.address}</li>
          </ul>
          <div className="mt-6 flex gap-3">
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-brand-600">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
            </a>
            <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-brand-600">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M14 9h3V5h-3c-2.8 0-4 1.8-4 4.3V11H7v4h3v7h4v-7h3l1-4h-4V9.5c0-.3.2-.5.5-.5Z" /></svg>
            </a>
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-[#25d366]">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-sand-200/60 sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} {site.name} · {site.legalName}</p>
          <p>{site.slogan}</p>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2 13.7 13.7 0 0 0 5.3 4.6c2 .8 2.8.9 3.8.8a3.2 3.2 0 0 0 2.1-1.5 2.6 2.6 0 0 0 .2-1.5c-.1-.1-.3-.2-.6-.3ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
    </svg>
  );
}
