"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error", message: string } | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus({ type: "error", message: "Token pemulihan tidak ditemukan di URL." });
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) return;

    setIsLoading(true);
    setStatus(null);

    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get("newPassword") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (newPassword !== confirmPassword) {
      setStatus({ type: "error", message: "Konfirmasi kata sandi tidak cocok." });
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Gagal mereset kata sandi.");
      }
      
      setStatus({ type: "success", message: data.message });
      (e.target as HTMLFormElement).reset();
      
      // Redirect after 3 seconds
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err: any) {
      setStatus({ type: "error", message: err.message || "Terjadi kesalahan sistem." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-md p-8 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl"
    >
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Buat Kata Sandi Baru</h1>
        <p className="text-sm text-gray-400">Pastikan kata sandi baru Anda kuat dan mudah diingat</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {status?.type === "success" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex gap-3 items-start flex-col"
          >
            <div className="flex gap-3 items-center">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <p>{status.message}</p>
            </div>
            <p className="text-xs text-emerald-500/80 mt-1">Mengalihkan ke halaman login...</p>
          </motion.div>
        )}

        {status?.type === "error" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium text-center"
          >
            {status.message}
          </motion.div>
        )}

        <div className="space-y-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
            </div>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              required
              minLength={6}
              disabled={!token || status?.type === "success"}
              className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all disabled:opacity-50"
              placeholder="Kata Sandi Baru"
            />
          </div>

          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
            </div>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={6}
              disabled={!token || status?.type === "success"}
              className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all disabled:opacity-50"
              placeholder="Konfirmasi Kata Sandi Baru"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !token || status?.type === "success"}
          className="w-full group relative flex justify-center items-center gap-2 py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0f0f0f] focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              Simpan Kata Sandi Baru
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
        
        <div className="text-center text-sm text-gray-400 mt-6 flex justify-center items-center gap-2">
          <span>Teringat kata sandi lama?</span>
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            Kembali ke Login
          </Link>
        </div>
      </form>
    </motion.div>
  );
}
