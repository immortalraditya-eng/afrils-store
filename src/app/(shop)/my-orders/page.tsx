"use client";

import { useState, useEffect } from "react";
import { Loader2, Package, Clock, Truck, CheckCircle, AlertCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";

type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  size?: string | null;
  product: { name: string; imageUrl: string };
};

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentCode: string | null;
  paymentQrUrl: string | null;
  paymentProof: string | null;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItem[];
};

const fetcher = (url: string) => fetch(url).then(res => res.json());

function LiveCountdown({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState("Menghitung...");
  
  useEffect(() => {
    // Expiration is 24 hours after creation
    const target = new Date(targetDate).getTime() + (24 * 60 * 60 * 1000); 
    
    const calculate = () => {
      const now = new Date().getTime();
      const distance = target - now;
      
      if (distance < 0) {
        setTimeLeft("Waktu Habis");
        return;
      }
      
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      
      setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };

    calculate(); // Initial call
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft === "Waktu Habis") {
    return <span className="font-mono bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded text-xs ml-2">Kadaluarsa</span>;
  }

  return (
    <span className="font-mono bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded text-xs ml-2 flex items-center inline-flex gap-1">
      <Clock className="w-3 h-3" /> {timeLeft}
    </span>
  );
}

export default function MyOrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // SWR for Real-Time Polling (every 5 seconds)
  const { data: orders = [], isLoading } = useSWR<Order[]>(
    status === "authenticated" ? `/api/my-orders` : null,
    fetcher,
    { refreshInterval: 5000 }
  );

  const getStatusDisplay = (order: Order) => {
    switch(order.status) {
      case "pending":
        if (order.paymentProof) {
          return { icon: Clock, text: "Menunggu Verifikasi", color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" };
        }
        return { icon: Clock, text: "Menunggu Pembayaran", color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20" };
      case "shipped":
        return { icon: Truck, text: "Sedang Dikirim", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" };
      case "postponed":
        return { icon: Clock, text: "Ditunda (Antar Besok)", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" };
      case "completed":
        return { icon: CheckCircle, text: "Selesai", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
      case "cancelled":
        return { icon: AlertCircle, text: "Dibatalkan", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" };
      default:
        return { icon: Package, text: order.status, color: "text-gray-400", bg: "bg-gray-500/10", border: "border-gray-500/20" };
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        // Optimistic UI update or let SWR handle it
        alert(newStatus === "postponed" ? "Permintaan antar besok telah dikirim." : "Pesanan berhasil dibatalkan.");
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan.");
    }
  };

  if (status === "loading" || (isLoading && orders.length === 0)) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
        <p>Memuat riwayat pesanan Anda...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">Pesanan Saya</h1>
        <p className="text-gray-400">Lacak dan lihat riwayat pembelian Anda di Afril's.</p>
        <p className="text-xs text-indigo-400 mt-2 flex items-center gap-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          Live Sync Active
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-12 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Package className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Belum ada pesanan</h2>
          <p className="text-gray-400 max-w-md mx-auto mb-8">
            Anda belum pernah melakukan pemesanan. Yuk mulai eksplorasi koleksi eksklusif kami!
          </p>
          <Link 
            href="/"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => {
            const statusConfig = getStatusDisplay(order);
            const StatusIcon = statusConfig.icon;

            return (
              <div key={order.id} className="bg-[#0f0f0f] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-colors">
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 bg-white/5">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">
                      Order ID: <span className="text-white font-mono">#{order.id.split('-')[0]}</span>
                      {order.status === "pending" && !order.paymentProof && (
                        <LiveCountdown targetDate={order.createdAt} />
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                  </div>
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}>
                    <StatusIcon className="w-4 h-4" />
                    {statusConfig.text}
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map(item => (
                      <div key={item.id} className="flex gap-4">
                        <div className="w-20 h-24 bg-[#1a1a1a] rounded-xl overflow-hidden flex-shrink-0 border border-white/5">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                              <Package className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                          <h4 className="font-semibold text-white text-lg mb-1">
                            {item.product.name} {item.size && <span className="text-indigo-400 text-sm ml-1">(Size: {item.size})</span>}
                          </h4>
                          <p className="text-gray-400 text-sm">
                            {item.quantity} x Rp {item.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Total Belanja</p>
                      <p className="text-2xl font-bold text-white">
                        Rp {order.totalAmount.toLocaleString("id-ID")}
                      </p>
                    </div>

                    {/* Payment Instructions Section */}
                    {order.status === "pending" && (
                      <div className="flex-1 max-w-md w-full bg-white/5 p-4 rounded-xl border border-white/10 relative overflow-hidden">
                        {order.paymentMethod === "cod" ? (
                          <div className="text-center p-4">
                            <h3 className="text-white font-bold mb-2">Bayar di Tempat (COD)</h3>
                            <p className="text-sm text-gray-400 mb-4">Siapkan uang tunai sebesar <strong className="text-indigo-400">Rp {order.totalAmount.toLocaleString("id-ID")}</strong> untuk diberikan kepada kurir saat barang tiba.</p>
                            
                            {/* COD Actions for Pending Orders */}
                            <div className="flex gap-2 justify-center">
                              <button 
                                onClick={() => handleStatusUpdate(order.id, "cancelled")}
                                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium rounded-lg transition-colors border border-red-500/20"
                              >
                                Batalkan Pesanan
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="p-4 bg-[#0a0a0a] rounded-lg border border-white/5">
                            {order.paymentMethod === "qris" ? (
                              <div className="text-center">
                                <h3 className="text-white font-bold mb-2">Scan QRIS Berikut</h3>
                                {order.paymentQrUrl ? (
                                  <>
                                    <div className="bg-white p-2 rounded-xl inline-block mb-3">
                                      <img src={order.paymentQrUrl} alt="QRIS Barcode" className="w-48 h-48" />
                                    </div>
                                    <p className="text-xs text-gray-400 mb-2">Scan menggunakan aplikasi E-Wallet atau M-Banking Anda.</p>
                                    <a href={order.paymentQrUrl} download="QRIS-AfrilsStore.png" target="_blank" rel="noreferrer" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center justify-center gap-1">
                                      ⬇️ Buka & Download QRIS
                                    </a>
                                  </>
                                ) : (
                                  <p className="text-sm text-yellow-500">Gagal memuat QRIS. Silakan hubungi admin.</p>
                                )}
                              </div>
                            ) : (
                              <div>
                                <h3 className="text-white font-bold mb-3">Transfer ke Virtual Account {order.paymentMethod.toUpperCase()}</h3>
                                {order.paymentCode ? (
                                  <>
                                    <div className="flex justify-between items-center bg-[#1a1a1a] p-3 rounded-lg mb-2">
                                      <div>
                                        <p className="text-xs text-gray-400">Nomor Virtual Account</p>
                                        <p className="text-lg font-mono text-white tracking-widest">{order.paymentCode}</p>
                                      </div>
                                      <button 
                                        onClick={() => {
                                          navigator.clipboard.writeText(order.paymentCode!);
                                          alert("Nomor VA berhasil disalin!");
                                        }}
                                        className="text-xs bg-indigo-500/20 text-indigo-400 px-3 py-1.5 rounded-lg hover:bg-indigo-500/30 transition-colors"
                                      >
                                        Salin
                                      </button>
                                    </div>
                                    <p className="text-sm text-gray-400">Total Tagihan otomatis terkunci di m-Banking Anda.</p>
                                  </>
                                ) : (
                                  <p className="text-sm text-yellow-500">Gagal memuat VA. Silakan hubungi admin.</p>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    {order.paymentProof && order.status === "pending" && (
                      <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20">
                        <CheckCircle className="w-4 h-4" />
                        Bukti bayar telah dikirim
                      </div>
                    )}

                    {order.status === "shipped" && (
                      <div className="flex-1">
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                          <div className="text-center md:text-left">
                            <p className="text-sm text-blue-400 font-medium mb-1">Pesanan Sedang Dikirim</p>
                            <p className="text-xs text-gray-400 uppercase">Resi: <span className="font-mono text-white text-sm tracking-wider ml-1">{order.trackingNumber || "Menunggu Resi..."}</span></p>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                            {order.paymentMethod === "cod" && (
                              <button 
                                onClick={() => handleStatusUpdate(order.id, "postponed")}
                                className="px-4 py-2 bg-[#1a1a1a] hover:bg-white/10 text-white font-medium rounded-xl transition-colors text-xs border border-white/10 whitespace-nowrap"
                              >
                                Tidak di rumah (Antar Besok)
                              </button>
                            )}
                            <button 
                              onClick={() => handleStatusUpdate(order.id, "completed")}
                              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition-colors text-sm shadow-lg shadow-emerald-500/20 whitespace-nowrap"
                            >
                              Pesanan Diterima
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
