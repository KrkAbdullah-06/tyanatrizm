export const site = {
  name: "Niğde Tyana Turizm",
  legalName: "Sinan Koç Turizm Seyahat Acentası",
  tursabNo: "17040",
  slogan: "Keşfet, Hayal Et, Yaşa!",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nigdetyanaturizm.com",
  phones: ["+90 539 309 15 63", "+90 533 058 10 51"],
  // WhatsApp hattı — birinci numara
  whatsapp: "905393091563",
  email: "info@nigdetyanaturizm.com",
  address: "Kale Mah. Emin Erişirgil Bulv. Nahita Center İş Merkezi No:16/94 Niğde/Merkez",
  instagram: "https://www.instagram.com/nigdetyanaturizm",
  facebook: "https://www.facebook.com/share/1KxpAqk9D1/",
  tursabUrl: "https://www.tursab.org.tr/tr/ddsv",
};

export const nav = [
  { label: "Anasayfa", href: "/" },
  { label: "Turlarımız", href: "/turlar" },
  { label: "Araçlarımız", href: "/araclarimiz" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "Galeri", href: "/galeri" },
  { label: "İletişim", href: "/iletisim" },
];

export function telHref(phone: string) {
  return `tel:${phone.replace(/\s/g, "")}`;
}

export function whatsappHref(text?: string) {
  return `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
