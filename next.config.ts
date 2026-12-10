import type { NextConfig } from "next";

// Eski WordPress sitesindeki adresler (Google'da kayıtlı) yeni sayfalara kalıcı yönlendirilir
const oldTourUrls: Record<string, string> = {
  "dogu-karadeniz": "dogu-karadeniz",
  "bati-karadeniz": "bati-karadeniz",
  "mardin-midyat": "mardin-midyat",
  "gap-turu": "gap-turu",
  "istanbul-adalar": "istanbul-adalar",
  "kuzey-ege": "kuzey-ege",
  "balon-seyir-kapadokya": "kapadokya",
  "erciyes-turu": "erciyes",
};

const nextConfig: NextConfig = {
  // Hostinger'ın küçük sunucularında derleme bellek yüzünden düşmesin diye tek işlemci
  experimental: { cpus: 1 },
  async redirects() {
    return [
      ...Object.entries(oldTourUrls).map(([oldSlug, slug]) => ({
        source: `/${oldSlug}`,
        destination: `/turlar/${slug}`,
        permanent: true,
      })),
      { source: "/nigde-turizm-hakkimizda", destination: "/hakkimizda", permanent: true },
      { source: "/galeri-tyana", destination: "/galeri", permanent: true },
      { source: "/nigde-tyana-turizm-turlar", destination: "/turlar", permanent: true },
      { source: "/tyana-gunubirlik-turlar", destination: "/turlar?tip=gunubirlik", permanent: true },
      { source: "/tyana-konaklamali-turlar", destination: "/turlar?tip=konaklamali", permanent: true },
      { source: "/nigde-tyana-iletisim", destination: "/iletisim", permanent: true },
    ];
  },
};

export default nextConfig;
