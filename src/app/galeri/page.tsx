import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Gallery } from "@/components/gallery/Gallery";

export const metadata: Metadata = {
  title: "Fotoğraf Galerisi",
  description: "Niğde Tyana Turizm turlarından kareler: Kapadokya, Karadeniz, Mardin, İstanbul, Ege ve daha fazlası.",
  alternates: { canonical: "/galeri" },
};

const PHOTOS = [
  { src: "/images/bg-taryn.webp", alt: "Kapadokya balonları" },
  { src: "/images/g-uzungol.webp", alt: "Uzungöl" },
  { src: "/images/cover-mardin-midyat.webp", alt: "Mardin" },
  { src: "/images/g-sumela.webp", alt: "Sümela Manastırı" },
  { src: "/images/cover-erciyes-turu.webp", alt: "Erciyes" },
  { src: "/images/g-hakkimizda1.webp", alt: "Galata Kulesi" },
  { src: "/images/g-ayder.webp", alt: "Ayder Yaylası" },
  { src: "/images/cover-gap-turu.webp", alt: "Balıklıgöl, Şanlıurfa" },
  { src: "/images/g-firtina.webp", alt: "Fırtına Vadisi" },
  { src: "/images/cover-kuzey-ege.webp", alt: "Ege kıyısı" },
  { src: "/images/g-adalar.webp", alt: "Büyükada" },
  { src: "/images/g-palovit.webp", alt: "Palovit Şelalesi" },
  { src: "/images/bg-yunustug.webp", alt: "Karadeniz kıyısı" },
  { src: "/images/cover-kapadokya.webp", alt: "Kapadokya gün doğumu" },
  { src: "/images/g-hakkimizda2.webp", alt: "Mardin taş evleri" },
  { src: "/images/g-borcka.webp", alt: "Borçka Karagöl" },
  { src: "/images/cover-bati-karadeniz.webp", alt: "Gölcük Gölü" },
  { src: "/images/g-p1.webp", alt: "İstanbul siluet" },
  { src: "/images/cover-istanbul-adalar.webp", alt: "Adalar iskelesi" },
  { src: "/images/g-p3.webp", alt: "Karlı zirve" },
];

export default function GalleryPage() {
  return (
    <>
      <PageHeader eyebrow="Galeri" title="Yollardan kareler" image="/images/g-ayder.webp" />
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <Gallery photos={PHOTOS} />
      </section>
    </>
  );
}
