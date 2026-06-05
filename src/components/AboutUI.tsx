"use client";

import { motion } from "framer-motion";
import { Sparkles, Heart, ShieldCheck, Leaf } from "lucide-react";
import Link from "next/link";

const FADE_UP = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

const STAGGER = {
  hidden: { opacity: 0 },
  visible: { transition: { staggerChildren: 0.2 } },
};

export function AboutUI() {
  return (
    <div className="flex flex-col items-center justify-center w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative w-full max-w-7xl mx-auto px-6 pt-40 pb-20 flex flex-col md:flex-row items-center justify-between gap-12">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[400px] h-[400px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

        <motion.div 
          className="w-full md:w-1/2 z-10"
          initial="hidden"
          animate="visible"
          variants={STAGGER}
        >
          <motion.h1 variants={FADE_UP} className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 text-white leading-[1.1]">
            Di Balik Helaian <br />
            <span className="font-light italic text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Afril&apos;s.</span>
          </motion.h1>
          <motion.p variants={FADE_UP} className="text-lg text-gray-400 max-w-lg leading-relaxed font-light border-l-2 border-indigo-500/30 pl-6">
            Lebih dari sekadar kain penutup, Afril&apos;s lahir dari visi untuk memadukan keanggunan abadi dengan kenyamanan modern bagi muslimah masa kini.
          </motion.p>
        </motion.div>

        {/* Bento Grid Images */}
        <motion.div 
          className="w-full md:w-1/2 z-10 grid grid-cols-2 gap-4 h-[500px]"
          initial="hidden"
          animate="visible"
          variants={STAGGER}
        >
          <motion.div variants={FADE_UP} className="col-span-1 row-span-2 relative rounded-3xl overflow-hidden bg-[#1a1a1a] border border-white/5">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-transparent z-10" />
            <img src="https://images.unsplash.com/photo-1589156191108-c762ff4b96ab?auto=format&fit=crop&q=80" alt="Detail kain" className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-700" />
          </motion.div>
          <motion.div variants={FADE_UP} className="col-span-1 row-span-1 relative rounded-3xl overflow-hidden bg-[#1a1a1a] border border-white/5">
             <img src="https://images.unsplash.com/photo-1621096338870-7b243ea56f92?auto=format&fit=crop&q=80" alt="Jahitan rapi" className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-700" />
          </motion.div>
          <motion.div variants={FADE_UP} className="col-span-1 row-span-1 relative rounded-3xl overflow-hidden bg-[#1a1a1a] border border-white/5 p-6 flex flex-col justify-end">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f0f] to-[#1a1a1a] -z-10" />
            <Sparkles className="w-8 h-8 text-indigo-400 mb-2" />
            <h3 className="text-white font-semibold">Desain Eksklusif</h3>
            <p className="text-xs text-gray-500 mt-1">Dibuat dengan tangan terampil.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Philosophy Section */}
      <section className="w-full bg-white/5 border-y border-white/5 mt-10">
        <div className="max-w-5xl mx-auto px-6 py-24 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={FADE_UP}
          >
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-8 text-white">
              <span className="text-indigo-400">&quot;</span>Kemewahan yang Sebenarnya <br/> Ada pada Kenyamanan.<span className="text-indigo-400">&quot;</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-loose font-light">
              Kami percaya bahwa busana muslim tidak harus membatasi ruang gerak. Dengan memilih material sutra dan katun terbaik, Afril&apos;s menciptakan harmoni antara ketaatan beragama dan apresiasi terhadap estetika desain yang tinggi.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
      <section className="w-full max-w-7xl mx-auto px-6 py-32 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial="hidden"
          animate="visible"
          variants={FADE_UP}
        >
          <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Pilar Brand Kami</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Prinsip yang kami pegang teguh dalam setiap helai benang yang kami jahit.</p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          initial="hidden"
          animate="visible"
          variants={STAGGER}
        >
          {[
            {
              icon: <ShieldCheck className="w-6 h-6 text-indigo-400" />,
              title: "Kualitas Tanpa Kompromi",
              desc: "Melewati kontrol kualitas yang ketat. Jahitan presisi dan material premium yang tahan lama."
            },
            {
              icon: <Heart className="w-6 h-6 text-rose-400" />,
              title: "Dibuat dengan Hati",
              desc: "Didesain dan diproduksi secara lokal oleh pengrajin yang menjunjung tinggi etika kerja."
            },
            {
              icon: <Leaf className="w-6 h-6 text-emerald-400" />,
              title: "Material Berkelanjutan",
              desc: "Berkomitmen pada lingkungan dengan meminimalisir limbah dan menggunakan pewarna ramah lingkungan."
            }
          ].map((value, idx) => (
            <motion.div 
              key={idx}
              variants={FADE_UP}
              className="bg-[#0f0f0f] border border-white/5 rounded-3xl p-8 hover:bg-white/5 transition-colors duration-500 group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transform translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-700">
                {value.icon}
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#1a1a1a] border border-white/5 flex items-center justify-center mb-6 shadow-inner relative z-10">
                {value.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3 relative z-10">{value.title}</h3>
              <p className="text-gray-400 font-light leading-relaxed relative z-10">{value.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA Footer */}
      <section className="w-full py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/20 to-transparent -z-10" />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={FADE_UP}
        >
          <h2 className="text-4xl font-bold text-white mb-6">Rasakan Sendiri Kualitasnya</h2>
          <Link 
            href="/koleksi"
            className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-white text-black font-semibold hover:scale-105 transition-transform duration-300 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
          >
            Lihat Koleksi Terbaru
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
