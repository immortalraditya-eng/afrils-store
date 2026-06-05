"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";

export function WishlistIcon() {
  const [mounted, setMounted] = useState(false);
  const items = useWishlistStore((state) => state.items);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="relative p-2 rounded-full bg-white/5 text-white flex items-center justify-center">
        <Heart className="w-5 h-5" />
      </div>
    );
  }

  return (
    <Link 
      href="/wishlist"
      className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors duration-200 flex items-center justify-center"
      title="Daftar Keinginan"
    >
      <Heart className={`w-5 h-5 ${items.length > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
      
      {items.length > 0 && (
        <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
          {items.length}
        </span>
      )}
    </Link>
  );
}
