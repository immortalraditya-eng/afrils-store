"use client";

import { useCartStore } from "@/store/cartStore";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
  const cart = useCartStore();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
    shippingMethod: "reguler",
    paymentMethod: "bca",
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const calculateShipping = () => {
    switch (formData.shippingMethod) {
      case "reguler": return 15000;
      case "nextday": return 30000;
      case "kargo": return 50000;
      default: return 0;
    }
  };

  const totalAmount = cart.getTotalPrice() + calculateShipping();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.items.length === 0) return;

    setIsLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.items,
          totalAmount,
          ...formData
        })
      });

      if (!res.ok) throw new Error("Checkout failed");

      // Clear cart and show success
      cart.clearCart();
      setIsSuccess(true);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memproses pesanan.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) return null;

  if (isSuccess) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">Pesanan Berhasil!</h1>
        <p className="text-gray-400 max-w-md text-center mb-8">
          Terima kasih telah berbelanja di Afril's. Pesanan Anda sedang kami proses. 
          Cek email Anda untuk instruksi pembayaran.
        </p>
        <div className="flex gap-4">
          <Link 
            href="/my-orders"
            className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-full hover:bg-indigo-500 transition-colors"
          >
            Lihat Pesanan Saya
          </Link>
          <Link 
            href="/"
            className="px-8 py-3 bg-white/10 text-white font-semibold rounded-full hover:bg-white/20 transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold text-white mb-4">Keranjang Kosong</h1>
        <p className="text-gray-400 mb-8">Anda belum menambahkan produk apapun ke keranjang.</p>
        <Link 
          href="/"
          className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-colors"
        >
          Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-7xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold text-white mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Form Details */}
        <div className="lg:col-span-2 space-y-10">
          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Data Diri */}
            <section>
              <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">1. Data Pengiriman</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Nama Lengkap</label>
                  <input required name="customerName" value={formData.customerName} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="Afril" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Email</label>
                  <input required type="email" name="customerEmail" value={formData.customerEmail} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="afril@example.com" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Nomor HP</label>
                  <input required name="customerPhone" value={formData.customerPhone} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="08123456789" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-400 mb-2">Alamat Lengkap</label>
                  <textarea required name="address" value={formData.address} onChange={handleChange} rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 resize-none" placeholder="Jl. Sudirman No. 1, Jakarta..." />
                </div>
              </div>
            </section>

            {/* 2. Pengiriman */}
            <section>
              <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">2. Metode Pengiriman</h2>
              <div className="space-y-4">
                {[
                  { id: "reguler", label: "Reguler (2-3 Hari)", price: 15000 },
                  { id: "nextday", label: "Next Day (1 Hari)", price: 30000 },
                  { id: "kargo", label: "Kargo (Lebih Murah)", price: 50000 },
                ].map(method => (
                  <label key={method.id} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${formData.shippingMethod === method.id ? 'bg-indigo-500/10 border-indigo-500' : 'bg-white/5 border-white/10 hover:border-white/20'}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="shippingMethod" value={method.id} checked={formData.shippingMethod === method.id} onChange={handleChange} className="accent-indigo-500 w-4 h-4" />
                      <span className="text-white font-medium">{method.label}</span>
                    </div>
                    <span className="text-indigo-400">Rp {method.price.toLocaleString("id-ID")}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* 3. Pembayaran */}
            <section>
              <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">3. Metode Pembayaran</h2>
              <div className="space-y-4">
                {[
                  { id: "bca", label: "Virtual Account BCA", desc: "Dicek otomatis", logo: <div className="font-extrabold text-blue-700 italic text-xl">BCA</div> },
                  { id: "mandiri", label: "Virtual Account Mandiri", desc: "Dicek otomatis", logo: <div className="font-extrabold text-yellow-500 text-lg">mandiri<span className="text-blue-800">.</span></div> },
                  { id: "qris", label: "QRIS", desc: "Gopay, OVO, Dana, LinkAja", logo: <div className="font-extrabold text-red-500 text-xl border-2 border-red-500 px-1 rounded bg-white">QRIS</div> },
                  { id: "cod", label: "Bayar di Tempat (COD)", desc: "Bayar ke Kurir", logo: <div className="font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded text-sm">COD</div> },
                ].map(method => (
                  <label key={method.id} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${formData.paymentMethod === method.id ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-white/5 border-white/10 hover:border-white/20'}`}>
                    <div className="flex items-center gap-4">
                      <input type="radio" name="paymentMethod" value={method.id} checked={formData.paymentMethod === method.id} onChange={handleChange} className="accent-indigo-500 w-5 h-5" />
                      <div>
                        <span className="text-white font-bold block">{method.label}</span>
                        <span className="text-gray-400 text-xs">{method.desc}</span>
                      </div>
                    </div>
                    <div className="bg-white/90 px-3 py-2 rounded-lg flex items-center justify-center min-w-[80px]">
                      {method.logo}
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-6 sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6">Ringkasan Pesanan</h2>
            
            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
              {cart.items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 bg-[#1a1a1a] rounded-lg overflow-hidden flex-shrink-0">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white line-clamp-2">
                      {item.name} {item.size && <span className="text-indigo-400">(Size: {item.size})</span>}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">{item.quantity} x Rp {item.price.toLocaleString("id-ID")}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-6 border-t border-white/10 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>Rp {cart.getTotalPrice().toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Ongkos Kirim</span>
                <span>Rp {calculateShipping().toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-lg pt-3">
                <span>Total</span>
                <span className="text-indigo-400">Rp {totalAmount.toLocaleString("id-ID")}</span>
              </div>
            </div>

            <button
              form="checkout-form"
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Bayar Sekarang"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
