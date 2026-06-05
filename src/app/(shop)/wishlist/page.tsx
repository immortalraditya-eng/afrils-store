import { Metadata } from "next";
import { WishlistUI } from "@/components/WishlistUI";

export const metadata: Metadata = {
  title: "Daftar Keinginan | Afril's",
  description: "Lihat daftar produk favorit Anda di Afril's.",
};

export default function WishlistPage() {
  return <WishlistUI />;
}
