"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Loader2, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store/uiStore";

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, closeCommandPalette, toggleCommandPalette } = useUIStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (e.key === "Escape" && isCommandPaletteOpen) {
        closeCommandPalette();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, toggleCommandPalette, closeCommandPalette]);

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = "hidden"; // Prevent scrolling
    } else {
      document.body.style.overflow = "auto";
      setQuery("");
      setResults([]);
    }
  }, [isCommandPaletteOpen]);

  // Debounced Search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const delayDebounceFn = setTimeout(() => {
      fetch(`/api/products?search=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setResults(data.slice(0, 5)); // Max 5 results for aesthetic
          setIsSearching(false);
        })
        .catch(() => setIsSearching(false));
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelectProduct = (id: string) => {
    closeCommandPalette();
    router.push(`/product/${id}`);
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-[999] flex items-start justify-center pt-[15vh] px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCommandPalette}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Palette Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
          >
            {/* Search Input Area */}
            <div className="flex items-center px-4 py-4 border-b border-white/10 relative">
              <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari produk, kategori, atau koleksi..."
                className="w-full bg-transparent text-white text-lg placeholder:text-gray-500 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <kbd className="hidden md:flex items-center gap-1 px-2 py-1 bg-white/10 text-gray-400 text-xs rounded border border-white/5 font-mono">
                  ESC
                </kbd>
                <button
                  onClick={closeCommandPalette}
                  className="p-1 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Results Area */}
            <div className="overflow-y-auto flex-1 p-2">
              {isSearching ? (
                <div className="py-14 flex justify-center items-center text-indigo-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : query.trim() && results.length === 0 ? (
                <div className="py-14 text-center text-gray-500">
                  <p>Tidak menemukan hasil untuk "{query}"</p>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Produk
                  </p>
                  {results.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleSelectProduct(product.id)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-white font-medium group-hover:text-indigo-400 transition-colors">
                            {product.name}
                          </h4>
                          <p className="text-xs text-gray-500">{product.category?.name || "Kategori"}</p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-300">
                        Rp {product.price.toLocaleString("id-ID")}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-8 px-4 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                    <Search className="w-6 h-6 text-gray-500" />
                  </div>
                  <p className="text-sm text-gray-400">Ketik apapun untuk mulai mencari</p>
                  <div className="flex gap-2 mt-4 text-xs text-gray-500 font-mono">
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10">gamis</span>
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10">koko</span>
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10">terbaru</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-500">
              <span className="flex items-center gap-1">
                Gunakan panah <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">↓</kbd> untuk navigasi
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px]">↵</kbd> untuk memilih
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
