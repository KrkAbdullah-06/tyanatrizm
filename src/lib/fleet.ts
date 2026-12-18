// Araç filosu — fotoğraflar firmanın kendi araçlarından.
export type FleetPhoto = { src: string; alt: string; w: number; h: number };

export type Vehicle = {
  model: string;
  tag: string;
  text: string;
  photo: FleetPhoto;
};

export const vehicles: Vehicle[] = [
  {
    model: "Mercedes-Benz Tourismo",
    tag: "Uzun yol",
    text: "Geniş camları, sessiz kabini ve yüksek koltuk konforuyla uzun turların vazgeçilmezi.",
    photo: { src: "/images/filo/tourismo-on.webp", alt: "Beyaz Mercedes-Benz Tourismo otobüs, önden görünüm", w: 900, h: 1600 },
  },
  {
    model: "Tyana Filosu",
    tag: "Grup turları",
    text: "Kalabalık gruplar için birden fazla araçla aynı programda, birlikte yola çıkıyoruz.",
    photo: { src: "/images/filo/filo-gunbatimi.webp", alt: "Gün batımında yan yana iki Tyana otobüsü", w: 1200, h: 1600 },
  },
  {
    model: "Gece yolculukları",
    tag: "Konaklamalı turlar",
    text: "Karadeniz, Ege ve GAP turlarında gece rahat bir yolculuk, sabah dinlenmiş bir varış.",
    photo: { src: "/images/filo/tourismo-gece.webp", alt: "Gece şehirde Niğde Tyana otobüsü", w: 900, h: 1600 },
  },
  {
    model: "Mercedes-Benz Travego",
    tag: "Konfor",
    text: "Travego ile şehirlerarası ve yurt içi turlarda konforlu, güvenli yolculuk.",
    photo: { src: "/images/filo/travego.webp", alt: "Ağaçların önünde Tyana logolu Mercedes-Benz Travego", w: 1200, h: 1600 },
  },
  {
    model: "Her mevsim yolda",
    tag: "Günübirlik turlar",
    text: "Kapadokya'dan Erciyes'e, günübirlik turlarda Niğde'den sabah hareket, akşam dönüş.",
    photo: { src: "/images/filo/tourismo-gunduz.webp", alt: "Gündüz ağaçlar arasında Mercedes-Benz Tourismo", w: 1200, h: 1600 },
  },
];

export const interiors: FleetPhoto[] = [
  { src: "/images/filo/ic-kirmizi-on.webp", alt: "Kırmızı perdeli otobüs içi, koltuklar", w: 1600, h: 1200 },
  { src: "/images/filo/ic-turuncu.webp", alt: "Turuncu koltuklu, tavan aydınlatmalı otobüs içi", w: 1200, h: 1600 },
  { src: "/images/filo/ic-kirmizi-arka.webp", alt: "Otobüs içi, koltuk arkaları ve koridor", w: 1600, h: 1200 },
  { src: "/images/filo/ic-gri-kirmizi.webp", alt: "Gri-kırmızı desenli koltuklar ve tavan lambaları", w: 1200, h: 1600 },
];
