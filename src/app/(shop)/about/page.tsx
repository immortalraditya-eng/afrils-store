import { Metadata } from "next";
import { AboutUI } from "@/components/AboutUI";

export const metadata: Metadata = {
  title: "Tentang Kami | Afril's",
  description: "Di balik helaian kain Afril's. Visi kami untuk memadukan keanggunan abadi dengan kenyamanan modern.",
};

export default function AboutPage() {
  return <AboutUI />;
}
