import Image from "next/image";
import { ProductGrid } from "@/components/ProductGrid";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative w-full max-w-7xl mx-auto px-6 pt-32 pb-24 flex flex-col items-center text-center">
        {/* Abstract Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[var(--color-primary-accent)] opacity-20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[300px] bg-[var(--color-secondary-accent)] opacity-20 blur-[100px] rounded-full pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8 text-xs font-medium text-gray-300">
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary-accent)] animate-pulse" />
          Koleksi Eksklusif Afril's Telah Hadir
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 glow-text max-w-4xl leading-tight">
          Eksklusivitas Dalam <br /> <span className="font-light italic text-[var(--color-foreground)]">Setiap Helai Kain.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed font-light">
          Tingkatkan gaya busana muslim Anda dengan koleksi premium dari Afril's.
          Desain minimalis, material berkualitas tinggi, dan potongan sempurna untuk kenyamanan sepanjang hari.
        </p>

        {/* CTAs */}
        <div className="flex gap-4">
          <button className="px-8 py-3 rounded-full bg-white text-black text-sm font-semibold hover:scale-105 transition-transform duration-300 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            Jelajahi Koleksi
          </button>
          <button className="px-8 py-3 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold glow-border transition-all duration-300 cursor-pointer">
            Lihat Katalog
          </button>
        </div>
      </section>

      {/* Featured Products Section with ProductGrid (Dynamic) */}
      <section className="w-full max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Koleksi Terbaru</h2>
            <p className="text-gray-400 max-w-xl">
              Karya terbaru dari desainer kami. Dibuat dengan bahan premium untuk kenyamanan ibadah dan aktivitas Anda sehari-hari.
            </p>
          </div>
        </div>

        <ProductGrid />
      </section>
    </div>
  );
}
