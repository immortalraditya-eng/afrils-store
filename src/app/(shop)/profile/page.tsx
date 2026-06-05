"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LogOut, User, Mail, Shield, Package } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  return (
    <div className="min-h-[70vh] w-full max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Profil Saya</h1>
        <p className="text-gray-400">Kelola informasi akun dan pengaturan keamanan Anda.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-[1fr_250px]">
        {/* Main Info Card */}
        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-4 border-b border-white/10 pb-6 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
              {session?.user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{session?.user?.name}</h2>
              <p className="text-gray-400 text-sm flex items-center gap-2 mt-1">
                <Mail className="w-4 h-4" />
                {session?.user?.email}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-indigo-400" />
                <div>
                  <p className="text-sm font-medium text-white">Nama Tampilan</p>
                  <p className="text-xs text-gray-400">{session?.user?.name}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-sm font-medium text-white">Role / Hak Akses</p>
                  <p className="text-xs text-gray-400 capitalize">{(session?.user as any)?.role || "Customer"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="space-y-4">
          <Link 
            href="/my-orders"
            className="flex items-center gap-3 w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white"
          >
            <Package className="w-5 h-5 text-indigo-400" />
            <span className="font-medium text-sm">Riwayat Pesanan</span>
          </Link>
          
          {(session?.user as any)?.role === "admin" && (
            <Link 
              href="/dashboard"
              className="flex items-center gap-3 w-full p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white"
            >
              <Shield className="w-5 h-5 text-purple-400" />
              <span className="font-medium text-sm">Admin Dashboard</span>
            </Link>
          )}

          <button 
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-3 w-full p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors text-rose-400 text-left mt-8"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Keluar Akun</span>
          </button>
        </div>
      </div>
    </div>
  );
}
