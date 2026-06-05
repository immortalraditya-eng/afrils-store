"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import useSWR from "swr";
import { ArrowRight, ShoppingBag } from "lucide-react";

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

export default function GamisPage() {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  
  const { data: products = [], isLoading } = useSWR<Product[]>("/api/products?public=true", fetcher, { 
    revalidateOnFocus: true,
    dedupingInterval: 60000 // Cache for 1 minute
  });
  const gamisProducts = products.filter(p => p.category?.name.toLowerCase() === "gamis");

  return (
    <div className="min-h-screen bg-[#1c1c1f] text-[#f2ebe5] selection:bg-[#d8b4a0] selection:text-white font-sans">
      {/* Abstract Background Orbs */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }} 
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-[#3a2f32] blur-[120px] opacity-50"
        />
        <motion.div 
          animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }} 
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-[40%] -right-[10%] w-[40vw] h-[40vw] rounded-full bg-[#2a2426] blur-[100px] opacity-60"
        />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-32 px-6 z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <p className="text-[#d8b4a0] uppercase tracking-[0.3em] text-sm mb-6 font-medium">Afril's Exclusive</p>
          <h1 className="text-6xl md:text-8xl font-serif mb-8 leading-tight text-white/90" style={{ textShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
            Elegansi dalam<br/>Setiap Helai.
          </h1>
          <p className="text-lg md:text-xl text-white/60 font-light leading-relaxed mb-12 max-w-2xl mx-auto">
            Koleksi Gamis premium yang memadukan keanggunan siluet syar'i dengan sentuhan modern yang lembut dan memikat.
          </p>
          
          <button 
            onClick={() => document.getElementById('gamis-collection')?.scrollIntoView({ behavior: 'smooth' })}
            className="group relative inline-flex items-center justify-center px-8 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-all overflow-hidden"
          >
            <span className="relative z-10 text-[#d8b4a0] font-medium tracking-wide group-hover:text-white transition-colors flex items-center gap-2">
              Lihat Koleksi <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </motion.div>
      </section>

      {/* Collection Grid */}
      <section id="gamis-collection" className="py-32 px-6 md:px-12 max-w-[1400px] mx-auto relative z-10">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[1, 2, 3].map(n => (
              <div key={n} className="aspect-[4/5] bg-white/5 animate-pulse rounded-3xl"></div>
            ))}
          </div>
        ) : gamisProducts.length === 0 ? (
           <div className="text-center text-white/50 py-20 font-serif">Koleksi gamis belum tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {gamisProducts.map((product, index) => {
              // Creating a staggered parallax effect
              const yOffset = index % 2 === 0 ? y1 : y2;
              
              return (
                <motion.div 
                  key={product.id}
                  style={{ y: yOffset }}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                >
                  <Link href={`/product/${product.id}`} className="block group">
                    <div className="aspect-[4/5] rounded-[2rem] overflow-hidden relative mb-6 border border-white/10 shadow-2xl bg-[#2a2426]">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-white/20 font-serif italic">No Image</span>
                        </div>
                      )}
                      
                      {/* Cashback Badge */}
                      {product.cashbackAmount ? (
                        <div className="absolute top-4 left-4 z-20 bg-[#d8b4a0]/90 backdrop-blur-md text-white text-[10px] font-bold px-4 py-2 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1 border border-white/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          Cashback Rp {product.cashbackAmount.toLocaleString("id-ID")}
                        </div>
                      ) : null}

                      {/* Soft Glassmorphism Overlay on Hover */}
                      <div className="absolute inset-0 bg-[#d8b4a0]/0 group-hover:bg-[#d8b4a0]/10 transition-colors duration-500 backdrop-blur-[0px] group-hover:backdrop-blur-[2px] flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4 group-hover:translate-y-0 transform">
                          <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-full flex items-center gap-2 font-medium">
                            <ShoppingBag className="w-4 h-4" /> Beli Sekarang
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-center px-4">
                      <h4 className="text-xl font-serif text-white/90 group-hover:text-[#d8b4a0] transition-colors mb-2">
                        {product.name}
                      </h4>
                      {product.promoPrice ? (
                        <div className="flex flex-col items-center justify-center">
                          <p className="text-[#d8b4a0]/50 font-light tracking-wide line-through text-sm">
                            Rp {product.price.toLocaleString("id-ID")}
                          </p>
                          <p className="text-[#d8b4a0] font-medium tracking-wide">
                            Rp {product.promoPrice.toLocaleString("id-ID")}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[#d8b4a0]/70 font-light tracking-wide">
                          Rp {product.price.toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
