"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeartCrack, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";

export function WishlistUI() {
  const [mounted, setMounted] = useState(false);
  const wishlist = useWishlistStore();
  const cart = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center pt-24">
        <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 pt-32 pb-24">
      <div className="flex items-center gap-3 mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-white">Daftar Keinginan</h1>
        <div className="px-3 py-1 bg-white/10 text-white rounded-full text-sm font-medium">
          {wishlist.items.length} Item
        </div>
      </div>

      {wishlist.items.length === 0 ? (
        <div className="w-full py-32 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
          <HeartCrack className="w-16 h-16 text-gray-600 mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2">Wishlist Masih Kosong</h2>
          <p className="text-gray-400 max-w-md mx-auto mb-8">
            Anda belum menambahkan produk apa pun ke daftar keinginan. Jelajahi koleksi kami dan temukan gaya favorit Anda.
          </p>
          <Link 
            href="/"
            className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-colors"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.items.map((item) => (
            <div key={item.id} className="group relative bg-[#1a1a1a] rounded-3xl overflow-hidden border border-white/5 flex flex-col">
              <div className="relative aspect-[3/4] overflow-hidden">
                <Link href={`/product/${item.id}`} className="absolute inset-0 z-10" />
                {item.imageUrl ? (
                  <img 
                    src={item.imageUrl} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#0f0f0f] text-gray-600">
                    No Image
                  </div>
                )}
                
                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    wishlist.removeItem(item.id);
                  }}
                  className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-white/10 transition-all border border-white/10"
                  title="Hapus dari wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <Link href={`/product/${item.id}`} className="text-lg font-medium text-white hover:text-indigo-400 transition-colors mb-1 line-clamp-1">
                  {item.name}
                </Link>
                <p className="text-indigo-400 font-bold mb-4">
                  Rp {item.price.toLocaleString("id-ID")}
                </p>

                <div className="mt-auto">
                  <button
                    onClick={() => {
                      cart.addItem({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        imageUrl: item.imageUrl,
                      });
                    }}
                    className="w-full py-3 bg-white text-black font-semibold rounded-2xl flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Tambah ke Keranjang
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
