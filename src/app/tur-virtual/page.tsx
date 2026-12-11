import type { Metadata } from "next";
import { VirtualTour } from "@/components/landing/virtual-tour";

export const metadata: Metadata = {
  title: "Tur 3D Kos | KosTrack",
  description:
    "Jelajahi prototipe tur 3D kos dan lihat contoh tata ruang kamar.",
};

export default function VirtualTourPage() {
  return <VirtualTour />;
}
