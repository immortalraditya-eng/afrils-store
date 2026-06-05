import { Metadata } from "next";
import { Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Afril's Store",
  description: "Kebijakan Privasi Afril's Store",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Kebijakan Privasi</h1>
          <p className="text-gray-400 mt-1">Terakhir diperbarui: 5 Juni 2026</p>
        </div>
      </div>

      <div className="prose prose-invert max-w-none text-gray-300 space-y-8 bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12">
        <section>
          <h2 className="text-xl font-bold text-white mb-4">1. Informasi yang Kami Kumpulkan</h2>
          <p>
            Saat Anda menggunakan layanan Afril's Store, kami mengumpulkan informasi yang Anda berikan secara langsung kepada kami, seperti:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Nama lengkap dan alamat email (saat mendaftar menggunakan Google atau kredensial).</li>
            <li>Alamat pengiriman dan nomor telepon (saat melakukan checkout).</li>
            <li>Riwayat transaksi dan preferensi produk Anda.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">2. Penggunaan Informasi</h2>
          <p>Informasi yang kami kumpulkan digunakan untuk:</p>
          <ul className="list-disc pl-6 mt-2 space-y-2">
            <li>Memproses dan memantau pesanan Anda.</li>
            <li>Mengirimkan invoice dan pembaruan status pesanan via Email.</li>
            <li>Memastikan keamanan transaksi (menghindari penipuan).</li>
            <li>Meningkatkan pengalaman pengguna di dalam platform kami.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">3. Keamanan Data</h2>
          <p>
            Kami menerapkan berbagai langkah keamanan fisik dan elektronik standar industri untuk melindungi informasi pribadi Anda. Kata sandi (jika ada) dienkripsi dengan standar <code>bcrypt</code>, dan seluruh jalur komunikasi menggunakan enkripsi SSL/TLS. Kami tidak pernah menyimpan detail lengkap kartu kredit atau metode pembayaran Anda di server kami (seluruh proses pembayaran dienkripsi oleh payment gateway berlisensi).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">4. Hubungi Kami</h2>
          <p>
            Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini, silakan hubungi Customer Service kami melalui WhatsApp atau kirim email ke <strong>hello@afrils.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
