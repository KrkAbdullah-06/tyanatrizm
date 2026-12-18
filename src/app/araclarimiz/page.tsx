import type { Metadata } from "next";
import { FleetShowcase } from "@/components/fleet/FleetShowcase";

export const metadata: Metadata = {
  title: "Araçlarımız",
  description:
    "Niğde Tyana Turizm filosu: Mercedes-Benz Tourismo ve Travego otobüslerimizle konforlu günübirlik ve konaklamalı turlar, grup ve okul gezileri.",
  alternates: { canonical: "/araclarimiz" },
};

export default function FleetPage() {
  return <FleetShowcase />;
}
