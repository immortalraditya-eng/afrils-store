"use client";

import { useState, useEffect } from "react";
import { Loader2, Package, Search, ChevronDown, CheckCircle, Truck, Clock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  product: { name: string; imageUrl: string };
};

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  shippingMethod: string;
  trackingNumber: string | null;
  paymentProof: string | null;
  createdAt: string;
  user: { name: string; email: string; address: string };
  items: OrderItem[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState("");

  const fetchOrders = () => {
    setIsLoading(true);
    fetch("/api/orders")
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateTrackingNumber = async (id: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selectedOrder?.status || "shipped", trackingNumber }),
      });
      if (res.ok) {
        fetchOrders();
        // Update selected order locally so modal updates
        setSelectedOrder(prev => prev ? { ...prev, trackingNumber } : null);
        alert("Nomor resi berhasil disimpan!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          order.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "pending":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"><Clock className="w-3 h-3"/> Pending</span>;
      case "shipped":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20"><Truck className="w-3 h-3"/> Shipped</span>;
      case "postponed":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20"><Clock className="w-3 h-3"/> Postponed</span>;
      case "completed":
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle className="w-3 h-3"/> Completed</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Order Management</h2>
          <p className="text-sm text-gray-400">View and manage customer orders.</p>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            placeholder="Search order ID or customer name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0f0f0f] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="relative min-w-[160px]">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-2 text-sm text-white appearance-none focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="completed">Completed</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-300">Order ID & Date</th>
                <th className="px-6 py-4 font-medium text-gray-300">Customer</th>
                <th className="px-6 py-4 font-medium text-gray-300">Items</th>
                <th className="px-6 py-4 font-medium text-gray-300">Total</th>
                <th className="px-6 py-4 font-medium text-gray-300">Status</th>
                <th className="px-6 py-4 font-medium text-gray-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="bg-white/5 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Package className="w-6 h-6 text-gray-400" />
                    </div>
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white mb-1">
                        #{order.id.split('-')[0]}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{order.user.name}</div>
                      <div className="text-xs text-gray-500">{order.user.email}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {order.items.length} items
                    </td>
                    <td className="px-6 py-4 font-medium text-white">
                      Rp {order.totalAmount.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2 items-start">
                        {getStatusBadge(order.status)}
                        {order.paymentProof && (
                          <a 
                            href={order.paymentProof} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-indigo-400 hover:text-indigo-300 underline"
                          >
                            Lihat Bukti Bayar
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {order.status === "pending" && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, "shipped")}
                          className="px-3 py-1.5 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          Mark Shipped
                        </button>
                      )}
                      {order.status === "shipped" && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, "completed")}
                          className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-medium transition-colors"
                        >
                          Mark Completed
                        </button>
                      )}
                      <button 
                        onClick={() => { setSelectedOrder(order); setTrackingNumber(order.trackingNumber || ""); }}
                        className="px-3 py-1.5 bg-white/5 text-white hover:bg-white/10 rounded-lg text-xs font-medium transition-colors"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setSelectedOrder(null); setTrackingNumber(""); }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Order #{selectedOrder.id.split('-')[0]}</h3>
                  <p className="text-sm text-gray-400">
                    {new Date(selectedOrder.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {getStatusBadge(selectedOrder.status)}
                  <button 
                    onClick={() => { setSelectedOrder(null); setTrackingNumber(""); }}
                    className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto flex-1 space-y-8">
                {/* Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Informasi Customer</h4>
                    <p className="text-white font-medium mb-1">{selectedOrder.user.name}</p>
                    <p className="text-gray-400 text-sm mb-3">{selectedOrder.user.email}</p>
                    <p className="text-gray-400 text-sm leading-relaxed border-t border-white/10 pt-3">
                      <span className="block text-gray-500 mb-1">Alamat Pengiriman:</span>
                      {selectedOrder.user.address || "Tidak ada alamat"}
                    </p>
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Pembayaran & Pengiriman</h4>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-400 text-sm">Pembayaran</span>
                      <span className="text-white font-medium uppercase">{selectedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-400 text-sm">Kurir</span>
                      <span className="text-white font-medium uppercase">
                        {selectedOrder.shippingMethod === 'reguler' ? 'Reguler (2-3 Hari)' : 
                         selectedOrder.shippingMethod === 'nextday' ? 'Next Day (1 Hari)' : 
                         selectedOrder.shippingMethod === 'kargo' ? 'Kargo' : selectedOrder.shippingMethod}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10">
                      <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Nomor Resi</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Masukkan Resi"
                          value={trackingNumber || selectedOrder.trackingNumber || ""}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                        />
                        <button 
                          onClick={() => updateTrackingNumber(selectedOrder.id)}
                          className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center my-4 border-t border-white/10 pt-3">
                      <span className="text-gray-400 text-sm">Total Belanja</span>
                      <span className="text-indigo-400 font-bold">Rp {selectedOrder.totalAmount.toLocaleString("id-ID")}</span>
                    </div>
                    {selectedOrder.paymentProof && (
                      <div className="border-t border-white/10 pt-3">
                        <a 
                          href={selectedOrder.paymentProof} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 w-full py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg text-sm font-medium transition-colors"
                        >
                          Lihat Bukti Transfer
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-4 border-b border-white/10 pb-2">Produk yang Dibeli</h4>
                  <div className="space-y-4">
                    {selectedOrder.items.map(item => (
                      <div key={item.id} className="flex gap-4 items-center bg-[#1a1a1a] p-3 rounded-xl border border-white/5">
                        <div className="w-16 h-16 bg-[#0f0f0f] rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                              <Package className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-semibold text-white text-sm mb-1">{item.product.name}</h5>
                          <p className="text-gray-400 text-xs">
                            {item.quantity} pcs × Rp {item.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div className="font-medium text-white text-sm">
                          Rp {(item.quantity * item.price).toLocaleString("id-ID")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
