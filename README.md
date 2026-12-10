# Niğde Tyana Turizm — web sitesi

nigdetyanaturizm.com için Next.js (16) sitesi. Anasayfada kaydırdıkça ilerleyen 3D otobüs yolculuğu (Three.js / React Three Fiber) var.

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # canlı derleme (webpack, tek işlemci — Hostinger için)
npm start
```

## İçerik nerede?

| Ne | Dosya |
|---|---|
| Telefon, e-posta, adres, WhatsApp, sosyal medya | `src/lib/site.ts` |
| Turlar (program, dahil/hariç, fotoğraflar) | `src/lib/tours.ts` |
| Fotoğraflar | `public/images/` |
| 3D sahne (otobüs, su kemerleri, balonlar, Erciyes, deniz) | `src/components/3d/` |

Eski WordPress adresleri (`/mardin-midyat`, `/balon-seyir-kapadokya` …) `next.config.ts` içinde yeni sayfalara yönlendirilir.

## Hostinger (Node.js)

- Derleme komutu: `npm run build`
- Başlatma komutu: `npm start`
- Ortam değişkeni (isteğe bağlı): `NEXT_PUBLIC_SITE_URL=https://nigdetyanaturizm.com`
