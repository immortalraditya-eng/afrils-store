import { Metadata } from "next";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | Afril's Store",
  description: "Syarat dan Ketentuan Layanan Afril's Store",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Syarat & Ketentuan</h1>
          <p className="text-gray-400 mt-1">Berlaku sejak: 5 Juni 2026</p>
        </div>
      </div>

      <div className="prose prose-invert max-w-none text-gray-300 space-y-8 bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12">
        <section>
          <h2 className="text-xl font-bold text-white mb-4">1. Pendahuluan</h2>
          <p>
            Selamat datang di Afril's Store. Dengan mengakses dan menggunakan situs web ini, Anda menyetujui untuk terikat oleh Syarat dan Ketentuan berikut ini. Harap membacanya dengan saksama sebelum menggunakan layanan kami.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">2. Pembelian dan Pembayaran</h2>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Semua harga produk yang tercantum adalah dalam Rupiah (IDR) dan dapat berubah sewaktu-waktu tanpa pemberitahuan.</li>
            <li>Untuk pembayaran Manual Transfer (BCA/Mandiri), Anda <strong>wajib</strong> mentransfer sejumlah nominal pesanan ditambah kode unik 3 digit (jika ada) untuk verifikasi otomatis.</li>
            <li>Untuk pembayaran *Cash On Delivery* (COD), Anda wajib menyiapkan uang tunai saat kurir tiba. Pembatalan pesanan COD hanya dapat dilakukan sebelum status pesanan berubah menjadi "Sedang Dikirim".</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">3. Pengiriman & Pengembalian</h2>
          <p>
            Barang yang sudah dibeli dan diterima dalam kondisi baik tidak dapat dikembalikan. Jika terjadi cacat produksi atau kesalahan pengiriman dari pihak kami, Anda dapat mengajukan retur maksimal 2x24 jam sejak barang diterima dengan melampirkan video *unboxing*.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">4. Hak Kekayaan Intelektual</h2>
          <p>
            Seluruh konten yang terdapat di situs ini, termasuk namun tidak terbatas pada desain, teks, grafis, logo, dan gambar, adalah milik Afril's Store dan dilindungi oleh undang-undang hak cipta Indonesia.
          </p>
        </section>
      </div>
    </div>
  );
}
