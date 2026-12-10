"use client";

import { useState } from "react";
import { whatsappHref } from "@/lib/site";
import { tours } from "@/lib/tours";

const input =
  "w-full rounded-xl border border-ink-900/10 bg-sand-50 px-4 py-3 text-ink-900 outline-none transition focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10";

/** Sunucu/mail ayarı gerektirmez: mesaj hazırlanıp WhatsApp'ta açılır. */
export function ContactForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="mt-6 grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const lines = [
          "Merhaba, web sitesinden yazıyorum.",
          `Ad Soyad: ${f.get("name")}`,
          f.get("phone") ? `Telefon: ${f.get("phone")}` : "",
          f.get("tour") ? `İlgilendiğim tur: ${f.get("tour")}` : "",
          f.get("people") ? `Kişi sayısı: ${f.get("people")}` : "",
          "",
          String(f.get("message") ?? ""),
        ].filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== ""));
        window.open(whatsappHref(lines.join("\n")), "_blank", "noopener,noreferrer");
        setSent(true);
      }}
    >
      <label className="block sm:col-span-1">
        <span className="mb-1.5 block text-sm font-semibold text-ink-800">Ad Soyad *</span>
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink-800">Telefon</span>
        <input name="phone" type="tel" autoComplete="tel" className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink-800">Hangi tur?</span>
        <select name="tour" className={input} defaultValue="">
          <option value="">Seçiniz (opsiyonel)</option>
          {tours.map((t) => (
            <option key={t.slug} value={t.title}>{t.shortTitle}</option>
          ))}
          <option value="Diğer">Diğer</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink-800">Kişi sayısı</span>
        <input name="people" type="number" min={1} max={60} className={input} />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-sm font-semibold text-ink-800">Mesajınız *</span>
        <textarea name="message" required rows={5} className={input} />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="rounded-full bg-brand-600 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700">
          WhatsApp ile Gönder
        </button>
        {sent && <p className="text-sm text-emerald-700">WhatsApp açıldı — mesajı orada göndermeyi unutmayın.</p>}
      </div>
    </form>
  );
}
