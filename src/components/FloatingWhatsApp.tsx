"use client";

import { MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";

export default function FloatingWhatsApp() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show button after a short delay to not distract immediately
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <a
      href="https://wa.me/6283136634699?text=Halo%20min,%20saya%20mau%20tanya%20produk%20di%20Afrils%20Store..."
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 left-6 z-40 group flex items-center justify-center"
    >
      <div className="absolute left-0 w-14 h-14 bg-emerald-500 rounded-full animate-ping opacity-30" />
      <div className="relative w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-110 hover:shadow-[0_0_25px_rgba(16,185,129,0.6)] transition-all duration-300">
        <MessageCircle className="w-7 h-7" />
      </div>
      
      {/* Tooltip */}
      <div className="absolute left-16 px-4 py-2 bg-white text-gray-900 text-sm font-semibold rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 pointer-events-none whitespace-nowrap">
        Tanya via WA 👋
        <div className="absolute top-1/2 -left-2 -translate-y-1/2 border-8 border-transparent border-r-white" />
      </div>
    </a>
  );
}
