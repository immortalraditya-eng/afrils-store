import { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";

export const metadata: Metadata = {
  title: "Koleksi Baru | Afril's",
  description: "Jelajahi koleksi busana muslim terbaru dari Afril's yang rilis dalam minggu ini.",
};

export default function KoleksiBaruPage() {
  return (
    <div className="flex flex-col items-center justify-center w-full overflow-hidden">
      {/* Hero Section for Koleksi Baru */}
      <section className="relative w-full max-w-7xl mx-auto px-6 pt-32 pb-16 flex flex-col items-center text-center">
        {/* Subtle Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-md mb-6 text-xs font-semibold text-indigo-300">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
          Rilis Minggu Ini
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 text-white">
          Koleksi <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Terbaru</span>
        </h1>

        {/* Subtitle */}
        <p className="text-gray-400 max-w-2xl text-lg md:text-xl font-light">
          Eksklusif dan terbatas. Temukan karya terbaru dari desainer kami sebelum kehabisan.
        </p>
      </section>

      {/* Dynamic Product Grid in 'New' Mode */}
      <section className="w-full max-w-7xl mx-auto px-6 pb-24 relative z-10">
        <ProductGrid isNewMode={true} />
      </section>
    </div>
  );
}
