import { ShopHeader } from "@/components/ShopHeader";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import LiveChatWidget from "@/components/LiveChatWidget";
import { MapPin, Mail, Phone } from "lucide-react";

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <ShopHeader />

      {/* Main Content Space */}
      <main className="flex-grow pt-[104px] min-h-screen">
        {children}
      </main>

      {/* Premium Redesigned Footer */}
      <footer className="relative mt-32 overflow-hidden border-t border-white/5 bg-[#050505]">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[50%] rounded-[100%] bg-indigo-900/10 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16">
            
            {/* Brand Section */}
            <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left">
              <div className="text-3xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 mb-6">
                Afril's.
              </div>
              <p className="text-base text-gray-400 leading-relaxed max-w-sm">
                Eksklusivitas dan keanggunan dalam balutan busana muslim modern. Diciptakan untuk menemani langkah anggun Anda di setiap momen berharga.
              </p>
            </div>

            {/* Links Section */}
            <div className="md:col-span-3 flex flex-col items-center md:items-start">
              <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-6">Eksplorasi</h3>
              <div className="flex flex-col gap-4 text-sm text-gray-400">
                <a href="/" className="hover:text-indigo-400 hover:translate-x-1 transition-all duration-300">Beranda</a>
                <a href="#" className="hover:text-indigo-400 hover:translate-x-1 transition-all duration-300">Koleksi Terbaru</a>
                <a href="#" className="hover:text-indigo-400 hover:translate-x-1 transition-all duration-300">Gamis Premium</a>
                <a href="#" className="hover:text-indigo-400 hover:translate-x-1 transition-all duration-300">Koko Elegan</a>
                <a href="#" className="hover:text-indigo-400 hover:translate-x-1 transition-all duration-300">Tentang Kami</a>
              </div>
            </div>

            {/* Contact Section */}
            <div className="md:col-span-4 flex flex-col items-center md:items-start">
              <h3 className="text-white text-sm font-semibold uppercase tracking-wider mb-6">Hubungi Kami</h3>
              <div className="flex flex-col gap-5 text-sm text-gray-400 w-full max-w-xs">
                
                <a 
                  href="https://instagram.com/afrilalaaa" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-indigo-500/30 transition-all duration-300 group"
                >
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                  </div>
                  <span className="font-medium">@afrilalaaa</span>
                </a>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-gray-500 mt-0.5 flex-shrink-0" />
                  <span>Jakarta Selatan, Daerah Khusus Ibukota Jakarta, Indonesia</span>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-500 flex-shrink-0" />
                  <span>hello@afrils.com</span>
                </div>
              </div>
            </div>

          </div>

          <div className="border-t border-white/5 mt-20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Afril's Muslim Apparel. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="/terms" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
      <LiveChatWidget />
      <FloatingWhatsApp />
    </>
  );
}
