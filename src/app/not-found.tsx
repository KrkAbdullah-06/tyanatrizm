import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="text-6xl" aria-hidden>🚌💨</p>
      <h1 className="mt-6 font-display text-4xl font-bold text-ink-950">Bu sayfa yoldan çıkmış</h1>
      <p className="mt-3 text-ink-600">Aradığınız sayfa bulunamadı. Belki bir turumuz ilginizi çeker?</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-full bg-ink-900 px-6 py-3 text-sm font-bold text-white">Anasayfa</Link>
        <Link href="/turlar" className="rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white">Turlarımız</Link>
      </div>
    </section>
  );
}
