"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeaderAuth } from "@/components/HeaderAuth";
import { CartDrawer } from "@/components/CartDrawer";
import { WishlistIcon } from "@/components/WishlistIcon";
import { Menu, X, Search } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

const NAV_ITEMS = [
  { label: "Beranda", path: "/" },
  { label: "Koleksi Baru", path: "/koleksi" },
  { label: "Gamis", path: "/gamis" },
  { label: "Koko", path: "/koko" },
  { label: "Tentang Kami", path: "/about" },
];

export function ShopHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 flex justify-center w-full transition-all duration-300 ${
        isScrolled ? "pt-4" : "pt-6"
      } px-4`}
    >
      <div 
        className={`flex items-center justify-between w-full max-w-[95%] xl:max-w-7xl rounded-full transition-all duration-500 ease-out border shadow-2xl ${
          isScrolled 
            ? "bg-[#0f0f0f]/80 backdrop-blur-xl border-white/10 px-6 py-3" 
            : "bg-[#0f0f0f]/40 backdrop-blur-md border-white/5 px-8 py-4"
        }`}
      >
        {/* Logo */}
        <Link 
          href="/" 
          className="relative z-10 flex items-center group"
        >
          <span className="text-xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 group-hover:from-indigo-300 group-hover:to-pink-300 transition-all duration-300">
            Afril's.
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 relative">
          {NAV_ITEMS.map((item, index) => {
            const isActive = pathname === item.path || (item.path !== "/" && pathname.startsWith(item.path));
            const isHovered = hoveredIndex === index;
            
            return (
              <div 
                key={item.label}
                className="relative"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Hover Background Pill */}
                {isHovered && (
                  <motion.div
                    layoutId="hoverPill"
                    className="absolute inset-0 bg-white/5 rounded-xl -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                <Link
                  href={item.path}
                  className={`relative block px-4 py-2 text-sm font-medium transition-colors duration-200 z-10 ${
                    isActive ? "text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {item.label}
                  
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute bottom-1 left-4 right-4 h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 z-10">
          <button 
            onClick={() => useUIStore.getState().toggleCommandPalette()}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors flex items-center justify-center group relative"
          >
            <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-black px-2 py-1 rounded text-white whitespace-nowrap">
              Ctrl+K
            </span>
          </button>
          <WishlistIcon />
          <CartDrawer />
          <HeaderAuth />
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors flex items-center justify-center"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Full-screen Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] bg-[#0f0f0f]/95 backdrop-blur-3xl flex flex-col items-center justify-center"
          >
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-8 right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white hover:text-rose-400 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            
            <nav className="flex flex-col items-center gap-8 mt-12">
              {NAV_ITEMS.map((item, index) => {
                const isActive = pathname === item.path || (item.path !== "/" && pathname.startsWith(item.path));
                
                return (
                  <motion.div
                    key={item.label}
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`text-4xl font-extrabold tracking-tight transition-all duration-300 ${
                        isActive 
                          ? "text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400" 
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
