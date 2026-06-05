"use client";

import { useEffect, useState } from "react";
import { Loader2, DollarSign, ShoppingBag, Users, Package, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  totalProducts: number;
  recentOrders: any[];
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(res => res.json())
      .then(data => {
        if (!data.error) setStats(data);
        setIsLoading(false);
      })
      .catch(console.error);
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
        <p className="text-gray-400">Loading dashboard data...</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight mb-2">Overview</h2>
        <p className="text-gray-400">Here's what's happening with your store today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-indigo-500/20"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Total Revenue</h3>
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">
            Rp {stats.totalRevenue.toLocaleString("id-ID")}
          </p>
          <div className="flex items-center text-sm text-emerald-400 gap-1 mt-2">
            <TrendingUp className="w-4 h-4" />
            <span>Dari pesanan selesai</span>
          </div>
        </div>

        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-purple-500/20"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Total Orders</h3>
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{stats.totalOrders}</p>
          <div className="flex items-center text-sm text-yellow-400 gap-1 mt-2">
            <Clock className="w-4 h-4" />
            <span>{stats.pendingOrders} pending</span>
          </div>
        </div>

        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-emerald-500/20"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Total Customers</h3>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{stats.totalCustomers}</p>
          <p className="text-sm text-gray-500 mt-2">Registered users</p>
        </div>

        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-orange-500/20"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Total Products</h3>
            <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-orange-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{stats.totalProducts}</p>
          <p className="text-sm text-gray-500 mt-2">Items in catalog</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <h3 className="text-lg font-bold text-white">Recent Orders</h3>
          <Link href="/dashboard/orders" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-300">Order ID</th>
                <th className="px-6 py-4 font-medium text-gray-300">Customer</th>
                <th className="px-6 py-4 font-medium text-gray-300">Amount</th>
                <th className="px-6 py-4 font-medium text-gray-300">Status</th>
                <th className="px-6 py-4 font-medium text-gray-300 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-white">#{order.id.split('-')[0]}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{order.user.name}</div>
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-medium">Rp {order.totalAmount.toLocaleString("id-ID")}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        order.status === 'shipped' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
