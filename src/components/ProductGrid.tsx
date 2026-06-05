"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { ShoppingCart, Loader2, Search, Filter } from "lucide-react";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  name: string;
  price: number;
  promoPrice?: number;
  cashbackAmount?: number;
  imageUrl: string;
  createdAt?: string;
  category: { name: string };
};

function ProductCard({ product }: { product: Product }) {
  const cart = useCartStore();
  const wishlist = useWishlistStore();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  // Hydration safety for local storage
  useEffect(() => {
    setIsWishlisted(wishlist.isInWishlist(product.id));
  }, [wishlist.items, product.id]);
  
  // Check if product is new (less than 7 days old)
  const isNew = product.createdAt 
    ? (new Date().getTime() - new Date(product.createdAt).getTime()) < (7 * 24 * 60 * 60 * 1000)
    : false;

  return (
    <div className="group flex flex-col">
      <div className="relative aspect-[3/4] bg-[#1a1a1a] rounded-3xl overflow-hidden mb-4 block border border-white/5">
        <Link href={`/product/${product.id}`} className="absolute inset-0 z-10" />
        
        {/* NEW Badge */}
        {isNew && (
          <div className="absolute top-4 left-4 z-20 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-indigo-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Baru
          </div>
        )}

        {/* Cashback Badge */}
        {product.cashbackAmount ? (
          <div className="absolute top-4 left-4 z-20 bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center gap-1 border border-emerald-400/50" style={{ marginTop: isNew ? '32px' : '0' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            Cashback Rp {product.cashbackAmount.toLocaleString("id-ID")}
          </div>
        ) : null}

        {/* Wishlist Button */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            wishlist.toggleItem({
              id: product.id,
              name: product.name,
              price: product.promoPrice || product.price,
              imageUrl: product.imageUrl
            });
          }}
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/30 backdrop-blur-md border border-white/10 flex items-center justify-center hover:bg-black/50 transition-all duration-300"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill={isWishlisted ? "rgb(244, 63, 94)" : "none"} 
            stroke={isWishlisted ? "rgb(244, 63, 94)" : "currentColor"} 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={`w-5 h-5 text-white transition-all duration-300 ${isWishlisted ? "scale-110" : "scale-100"}`}
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            No Image
          </div>
        )}
        
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col p-4 z-20 gap-3">

          <Link 
            href={`/product/${product.id}`}
            className="w-full py-3.5 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300 z-30 relative"
          >
            <ShoppingCart className="w-4 h-4" />
            Pilih Ukuran
          </Link>
        </div>
      </div>
      <div className="flex justify-between items-start gap-4 px-1">
        <div>
          <Link href={`/product/${product.id}`}>
            <h3 className="font-semibold text-lg leading-tight text-white hover:text-indigo-400 transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-gray-400 mt-1">{product.category?.name}</p>
        </div>
        <div className="flex flex-col items-end">
          {product.promoPrice ? (
            <>
              <p className="text-xs text-gray-500 line-through">Rp {product.price.toLocaleString("id-ID")}</p>
              <p className="font-bold text-rose-500 whitespace-nowrap bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-lg text-sm mt-1">
                Rp {product.promoPrice.toLocaleString("id-ID")}
              </p>
            </>
          ) : (
            <p className="font-bold text-white whitespace-nowrap bg-white/10 px-3 py-1 rounded-lg text-sm mt-1">
              Rp {product.price.toLocaleString("id-ID")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({ isNewMode = false }: { isNewMode?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  useEffect(() => {
    // Fetch categories
    fetch("/api/categories")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCategories(data);
        } else {
          console.error("Failed to load categories", data);
          setCategories([]);
        }
      })
      .catch(err => {
        console.error(err);
        setCategories([]);
      });
  }, []);

  useEffect(() => {
    setIsLoading(true);
    
    // Build query
    const params = new URLSearchParams();
    if (searchTerm) params.append("search", searchTerm);
    if (selectedCategory !== "all") params.append("categoryId", selectedCategory);
    if (isNewMode) params.append("isNew", "true");
    params.append("public", "true");
    
    fetch(`/api/products?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProducts(data);
        } else {
          console.error("Failed to load products", data);
          setProducts([]);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setProducts([]);
        setIsLoading(false);
      });
  }, [searchTerm, selectedCategory, isNewMode]);

  return (
    <div className="space-y-8">
      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-500" />
          </div>
          <input
            type="text"
            placeholder="Cari koleksi idamanmu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#1a1a1a] border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-lg shadow-black/20"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`whitespace-nowrap px-6 py-4 rounded-2xl font-medium transition-all ${
              selectedCategory === "all" 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                : "bg-[#1a1a1a] text-gray-400 hover:text-white border border-white/5"
            }`}
          >
            Semua
          </button>
          {Array.isArray(categories) && categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`whitespace-nowrap px-6 py-4 rounded-2xl font-medium transition-all ${
                selectedCategory === cat.id 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                  : "bg-[#1a1a1a] text-gray-400 hover:text-white border border-white/5"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
          <p>Mencari produk...</p>
        </div>
      ) : !Array.isArray(products) || products.length === 0 ? (
        <div className="text-center py-20 bg-[#1a1a1a] rounded-3xl border border-white/5">
          <Filter className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Tidak Ditemukan</h3>
          <p className="text-gray-500">Produk yang kamu cari tidak tersedia saat ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
