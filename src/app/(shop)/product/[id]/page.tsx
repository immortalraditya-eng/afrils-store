"use client";

import { use } from "react";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { ShoppingCart, Loader2, ArrowLeft, Star, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type Product = {
  id: string;
  name: string;
  price: number;
  promoPrice?: number;
  cashbackAmount?: number;
  description: string;
  stock: number;
  imageUrl: string;
  category: { name: string };
  sizes: { id: string; size: string; stock: number }[];
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { name: string };
};

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => {
  if (!res.ok) throw new Error("Not found");
  return res.json();
});

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const cart = useCartStore();
  const { data: session } = useSession();
  
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeAyah, setSizeAyah] = useState("");
  const [sizeIbu, setSizeIbu] = useState("");
  const [sizeAnakLaki, setSizeAnakLaki] = useState("");
  const [sizeAnakPerempuan, setSizeAnakPerempuan] = useState("");
  const [sizeError, setSizeError] = useState("");
  
  // Real-time polling with SWR
  const { data: product, error: productError, isLoading } = useSWR<Product>(
    `/api/products/${id}`, 
    fetcher, 
    { refreshInterval: 3000 } // Poll every 3 seconds for live stock
  );

  const { data: reviews = [], mutate: mutateReviews } = useSWR<Review[]>(
    `/api/reviews/${id}`, 
    fetcher
  );

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const handleAddToCart = () => {
    if (product) {
      const isFamilySet = product.category?.name.toLowerCase().includes("couple") || product.category?.name.toLowerCase().includes("keluarga");
      
      let finalSize = selectedSize;

      if (isFamilySet) {
        if (!sizeAyah || !sizeIbu || !sizeAnakLaki || !sizeAnakPerempuan) {
          setSizeError("Silakan pilih ukuran untuk semua anggota keluarga (Ayah, Ibu, Anak Laki-laki, Anak Perempuan)");
          return;
        }
        finalSize = `Ayah ${sizeAyah}, Ibu ${sizeIbu}, Anak Laki ${sizeAnakLaki}, Anak Perempuan ${sizeAnakPerempuan}`;
      } else if (product.sizes && product.sizes.length > 0 && !selectedSize) {
        setSizeError("Silakan pilih ukuran terlebih dahulu");
        return;
      }
      
      cart.addItem({
        id: product.id,
        productId: product.id,
        name: product.name,
        price: product.promoPrice || product.price,
        imageUrl: product.imageUrl,
        quantity: quantity,
        size: finalSize || undefined,
      });
      setSizeError("");
      alert("Produk ditambahkan ke keranjang!");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      setReviewError("Silakan login untuk memberikan ulasan.");
      return;
    }

    setIsSubmitting(true);
    setReviewError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, rating, comment })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim ulasan");
      
      setComment("");
      setRating(5);
      mutateReviews();
    } catch (err: any) {
      setReviewError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-500" />
        <p>Memuat detail produk...</p>
      </div>
    );
  }

  if (productError || (!isLoading && !product)) {
    return (
      <div className="min-h-screen pt-32 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold text-white mb-4">Produk Tidak Ditemukan</h1>
        <p className="text-gray-400 mb-8">Produk yang Anda cari mungkin sudah dihapus atau tidak tersedia.</p>
        <Link 
          href="/"
          className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const isFamilySet = product?.category?.name.toLowerCase().includes("couple") || product?.category?.name.toLowerCase().includes("keluarga");

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 max-w-7xl mx-auto">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-10"
      >
        <ArrowLeft className="w-5 h-5" />
        Kembali
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 mb-20">
        {/* Product Image */}
        <div className="relative aspect-[3/4] bg-[#1a1a1a] rounded-3xl overflow-hidden border border-white/10">
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-600">
              Tidak ada gambar
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col">
          <div className="mb-8">
            <p className="text-indigo-400 font-medium mb-2">{product.category?.name}</p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex flex-col">
                {product.promoPrice ? (
                  <>
                    <span className="text-xl text-gray-500 line-through mb-1">
                      Rp {product.price.toLocaleString("id-ID")}
                    </span>
                    <span className="text-4xl font-bold text-rose-400">
                      Rp {product.promoPrice.toLocaleString("id-ID")}
                    </span>
                  </>
                ) : (
                  <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                    Rp {product.price.toLocaleString("id-ID")}
                  </span>
                )}
                
                {product.cashbackAmount ? (
                  <div className="inline-flex mt-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-1.5 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(16,185,129,0.2)] items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Dapat Cashback Rp {product.cashbackAmount.toLocaleString("id-ID")}
                  </div>
                ) : null}
              </div>

              {reviews.length > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 rounded-full border border-yellow-500/20 ml-auto self-start">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-yellow-500 font-bold text-sm">{averageRating}</span>
                  <span className="text-gray-400 text-sm">({reviews.length})</span>
                </div>
              )}
            </div>
          </div>

          <div className="prose prose-invert mb-10 max-w-none text-gray-300">
            <h3 className="text-white text-lg font-semibold mb-3">Deskripsi Produk</h3>
            <p className="whitespace-pre-line leading-relaxed">
              {product.description || "Tidak ada deskripsi untuk produk ini."}
            </p>
          </div>

          <div className="mt-auto space-y-6">

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-white text-lg font-semibold">
                    {isFamilySet ? "Pilih Ukuran Keluarga" : "Pilih Ukuran"}
                  </h3>
                </div>
                
                {isFamilySet ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-gray-400 font-medium">Ukuran Ayah</label>
                      <select 
                        value={sizeAyah} 
                        onChange={(e) => { setSizeAyah(e.target.value); setSizeError(""); setQuantity(1); }}
                        className="bg-[#1a1a1a] border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      >
                        <option value="" disabled>-- Pilih Ukuran --</option>
                        <option value="Tidak Pesan">Tidak Pesan</option>
                        {product.sizes.map(s => (
                          <option key={`ayah-${s.id}`} value={s.size} disabled={s.stock === 0}>
                            {s.size} {s.stock === 0 ? "(Habis)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-gray-400 font-medium">Ukuran Ibu</label>
                      <select 
                        value={sizeIbu} 
                        onChange={(e) => { setSizeIbu(e.target.value); setSizeError(""); setQuantity(1); }}
                        className="bg-[#1a1a1a] border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      >
                        <option value="" disabled>-- Pilih Ukuran --</option>
                        <option value="Tidak Pesan">Tidak Pesan</option>
                        {product.sizes.map(s => (
                          <option key={`ibu-${s.id}`} value={s.size} disabled={s.stock === 0}>
                            {s.size} {s.stock === 0 ? "(Habis)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-gray-400 font-medium">Ukuran Anak Laki-laki</label>
                      <select 
                        value={sizeAnakLaki} 
                        onChange={(e) => { setSizeAnakLaki(e.target.value); setSizeError(""); setQuantity(1); }}
                        className="bg-[#1a1a1a] border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      >
                        <option value="" disabled>-- Pilih Ukuran --</option>
                        <option value="Tidak Pesan">Tidak Pesan</option>
                        {product.sizes.map(s => (
                          <option key={`anaklaki-${s.id}`} value={s.size} disabled={s.stock === 0}>
                            {s.size} {s.stock === 0 ? "(Habis)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-gray-400 font-medium">Ukuran Anak Perempuan</label>
                      <select 
                        value={sizeAnakPerempuan} 
                        onChange={(e) => { setSizeAnakPerempuan(e.target.value); setSizeError(""); setQuantity(1); }}
                        className="bg-[#1a1a1a] border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      >
                        <option value="" disabled>-- Pilih Ukuran --</option>
                        <option value="Tidak Pesan">Tidak Pesan</option>
                        {product.sizes.map(s => (
                          <option key={`anakpr-${s.id}`} value={s.size} disabled={s.stock === 0}>
                            {s.size} {s.stock === 0 ? "(Habis)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((s) => {
                      const isOutOfStock = s.stock === 0;
                      const isSelected = selectedSize === s.size;
                      return (
                        <button
                          key={s.id}
                          disabled={isOutOfStock}
                          onClick={() => {
                            setSelectedSize(s.size);
                            setSizeError("");
                            // Reset quantity to 1 when size changes to avoid exceeding new stock limit
                            setQuantity(1); 
                          }}
                          className={`min-w-[5rem] flex flex-col items-center justify-center px-4 py-2 rounded-xl transition-all border ${
                            isOutOfStock
                              ? "bg-white/5 border-white/5 text-gray-600 cursor-not-allowed"
                              : isSelected
                              ? "bg-indigo-600 border-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]"
                              : "bg-[#1a1a1a] border-white/10 text-gray-300 hover:border-indigo-400 hover:text-indigo-400"
                          }`}
                        >
                          <span className="font-bold text-base">{s.size}</span>
                          <span className="text-[10px] font-medium opacity-80 mt-0.5">
                            {isOutOfStock ? "Habis" : `${s.stock} pcs lagi`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {sizeError && <p className="text-rose-400 text-sm mt-3 font-medium bg-rose-500/10 px-4 py-2 rounded-lg border border-rose-500/20">{sizeError}</p>}
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-gray-400">Stok Tersedia:</span>
                <span className="text-white font-medium bg-white/10 px-3 py-1 rounded-full text-sm">
                  {product.sizes && product.sizes.length > 0 
                    ? product.sizes.reduce((acc, s) => acc + s.stock, 0) 
                    : product.stock} pcs
                </span>
              </div>
              
              <div className="flex items-center gap-4 bg-[#1a1a1a] rounded-xl p-1 border border-white/5">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>
                </button>
                <span className="text-lg font-medium w-8 text-center text-white">{quantity}</span>
                <button 
                  onClick={() => {
                    const currentStock = selectedSize 
                      ? product.sizes?.find(s => s.size === selectedSize)?.stock || 0
                      : (product.sizes && product.sizes.length > 0 
                          ? product.sizes.reduce((acc, s) => acc + s.stock, 0) 
                          : product.stock);
                    setQuantity(Math.min(currentStock, quantity + 1));
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleAddToCart}
                disabled={
                  product.sizes && product.sizes.length > 0 
                    ? product.sizes.reduce((acc, s) => acc + s.stock, 0) === 0 
                    : product.stock === 0
                }
                className="flex-1 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                {(product.sizes && product.sizes.length > 0 
                    ? product.sizes.reduce((acc, s) => acc + s.stock, 0) === 0 
                    : product.stock === 0) 
                  ? "Stok Habis" 
                  : `Tambah ${quantity} ke Keranjang`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border-t border-white/10 pt-16">
        <div className="flex items-center gap-3 mb-10">
          <MessageSquare className="w-6 h-6 text-indigo-400" />
          <h2 className="text-2xl font-bold text-white">Ulasan Pembeli</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Review Form */}
          <div className="lg:col-span-1">
            <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4">Tulis Ulasan</h3>
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Penilaian</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star className={`w-8 h-8 ${rating >= star ? "text-yellow-500 fill-yellow-500" : "text-gray-600"} transition-colors`} />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Komentar (Opsional)</label>
                  <textarea 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 resize-none"
                    placeholder="Bagaimana kualitas produk ini?"
                  />
                </div>

                {reviewError && (
                  <p className="text-sm text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">{reviewError}</p>
                )}

                <button 
                  type="submit"
                  disabled={isSubmitting || !session}
                  className="w-full py-3 bg-white text-black font-semibold rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex justify-center"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Kirim Ulasan"}
                </button>
                {!session && (
                  <p className="text-xs text-center text-gray-500 mt-2">Login untuk memberikan ulasan</p>
                )}
              </form>
            </div>
          </div>

          {/* Review List */}
          <div className="lg:col-span-2 space-y-6">
            {reviews.length === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                <Star className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-white mb-1">Belum ada ulasan</h3>
                <p className="text-gray-500 text-sm">Jadilah yang pertama mengulas produk ini!</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg">
                        {review.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{review.user.name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-700"}`} />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-gray-300 mt-4 leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
