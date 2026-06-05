"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import useSWR from "swr";
import { ArrowRight, ShoppingCart } from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: number;
  promoPrice?: number;
  cashbackAmount?: number;
  imageUrl: string;
  category: { name: string };
};

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function KokoPage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const { data: products = [], isLoading } = useSWR<Product[]>("/api/products?public=true", fetcher, { 
    revalidateOnFocus: true,
    dedupingInterval: 60000 // Cache for 1 minute
  });
  const kokoProducts = products.filter(p => p.category?.name.toLowerCase() === "koko");

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden selection:bg-white selection:text-black">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ y, opacity }} className="absolute inset-0 z-0 flex items-center justify-center">
          <h1 className="text-[15vw] font-black tracking-tighter text-white/5 whitespace-nowrap select-none">
            KOKO MEN
          </h1>
        </motion.div>
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 uppercase">
              Sharp. Solid.<br/>Uncompromising.
            </h2>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
              Koleksi Koko eksklusif dengan potongan presisi dan material premium. Didesain untuk pria yang memahami arti karakter.
            </p>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-black px-8 py-4 font-bold tracking-widest uppercase text-sm flex items-center gap-3 mx-auto hover:bg-gray-200 transition-colors"
              onClick={() => {
                document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Jelajahi Koleksi <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Collection Section */}
      <section id="collection" className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto relative z-10 bg-black">
        <div className="mb-16 flex items-end justify-between border-b border-white/10 pb-6">
          <h3 className="text-3xl font-bold uppercase tracking-widest">Katalog Utama</h3>
          <span className="text-gray-500 font-mono text-sm">{kokoProducts.length} ARTIKEL</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(n => (
              <div key={n} className="aspect-[3/4] bg-white/5 animate-pulse rounded-3xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {kokoProducts.map((product, index) => (
              <Link href={`/product/${product.id}`} key={product.id}>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative cursor-pointer"
                >
                  <div className="aspect-[3/4] bg-[#0f0f0f] overflow-hidden relative border border-white/5 rounded-3xl">
                    {/* The Image has a grayscale filter by default, color on group-hover */}
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.33,1,0.68,1)]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#111]">
                        <span className="text-white/20 font-bold uppercase tracking-widest">NO IMAGE</span>
                      </div>
                    )}
                    
                    {/* Cashback Badge */}
                    {product.cashbackAmount ? (
                      <div className="absolute top-4 left-4 z-20 bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center gap-1 border border-emerald-400/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                        Cashback Rp {product.cashbackAmount.toLocaleString("id-ID")}
                      </div>
                    ) : null}

                    {/* Hover Overlay Details */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                      <div className="w-full translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        <div className="flex justify-between items-center w-full">
                          <p className="text-white font-mono text-sm">Lihat Detail</p>
                          <ShoppingCart className="text-white w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-between items-start">
                    <div>
                      <h4 className="text-lg font-bold uppercase tracking-wide text-gray-200 group-hover:text-white transition-colors">{product.name}</h4>
                      <p className="text-gray-500 text-sm mt-1">Koleksi Koko</p>
                    </div>
                    <div className="flex flex-col items-end">
                      {product.promoPrice ? (
                        <>
                          <span className="text-xs text-gray-500 line-through">Rp {product.price.toLocaleString("id-ID")}</span>
                          <span className="text-rose-500 font-mono bg-rose-500/10 px-3 py-1 text-sm border border-rose-500/20 rounded-full mt-1">
                            Rp {product.promoPrice.toLocaleString("id-ID")}
                          </span>
                        </>
                      ) : (
                        <span className="text-white font-mono bg-white/10 px-3 py-1 text-sm border border-white/10 rounded-full mt-1">
                          Rp {product.price.toLocaleString("id-ID")}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
