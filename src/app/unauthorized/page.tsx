import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center mb-6">
        <ShieldAlert className="w-12 h-12 text-rose-500" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-4">Akses Ditolak</h1>
      <p className="text-gray-400 max-w-md mx-auto mb-8">
        Maaf, Anda tidak memiliki izin untuk mengakses halaman ini. Halaman ini khusus untuk Administrator.
      </p>
      <Link 
        href="/"
        className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
