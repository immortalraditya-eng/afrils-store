"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Category = {
  id: string;
  name: string;
};

import { use } from "react";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    price: "",
    stock: "",
    description: "",
    imageUrl: "",
    promoPrice: "",
    cashbackAmount: "",
    isArchived: false,
  });

  useEffect(() => {
    // Fetch categories and product data
    Promise.all([
      fetch("/api/categories").then(res => res.json()),
      fetch(`/api/products/${id}`).then(res => {
        if (!res.ok) throw new Error("Failed to fetch product");
        return res.json();
      })
    ])
    .then(([categoriesData, productData]) => {
      setCategories(categoriesData);
      setFormData({
        name: productData.name,
        categoryId: productData.categoryId,
        price: productData.price.toString(),
        stock: productData.stock.toString(),
        description: productData.description || "",
        imageUrl: productData.imageUrl || "",
        promoPrice: productData.promoPrice?.toString() || "",
        cashbackAmount: productData.cashbackAmount?.toString() || "",
        isArchived: productData.isArchived || false,
      });
      setIsFetching(false);
    })
    .catch(err => {
      console.error(err);
      setError("Failed to load data.");
      setIsFetching(false);
    });
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        promoPrice: formData.promoPrice ? Number(formData.promoPrice) : null,
        cashbackAmount: formData.cashbackAmount ? Number(formData.cashbackAmount) : null,
      };

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        console.error("API Error:", errData);
        if (errData && errData.details) {
          throw new Error(errData.details.map((d: any) => d.message).join(", "));
        }
        throw new Error(errData?.error || "Failed to update product");
      }

      toast.success("Product updated successfully!");
      router.push("/dashboard/products");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "An unexpected error occurred while deleting");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Link 
          href="/dashboard/products"
          className="p-2 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Edit Product</h2>
          <p className="text-sm text-gray-400">Update product information.</p>
        </div>
      </div>

      <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6 md:p-8">

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1.5">
                Product Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-300 mb-1.5">
                  Category *
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Price (Rp) *
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="promoPrice" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Promo Price (Rp) <span className="text-gray-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="promoPrice"
                    name="promoPrice"
                    type="number"
                    min="0"
                    value={formData.promoPrice}
                    onChange={handleChange}
                    placeholder="Leave empty if no promo"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="stock" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Stock *
                  </label>
                  <input
                    id="stock"
                    name="stock"
                    type="number"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="cashbackAmount" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Cashback (Rp) <span className="text-gray-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="cashbackAmount"
                    name="cashbackAmount"
                    type="number"
                    min="0"
                    value={formData.cashbackAmount}
                    onChange={handleChange}
                    placeholder="e.g. 50000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Product Image *
                </label>
                
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      // 1. Show local preview instantly
                      const objectUrl = URL.createObjectURL(file);
                      setFormData(prev => ({ ...prev, imageUrl: objectUrl }));
                      setIsLoading(true);

                      // 2. Upload to server
                      const uploadData = new FormData();
                      uploadData.append("file", file);

                      try {
                        const res = await fetch("/api/upload", {
                          method: "POST",
                          body: uploadData,
                        });
                        
                        if (!res.ok) throw new Error("Upload failed");
                        
                        const data = await res.json();
                        setFormData(prev => ({ ...prev, imageUrl: data.imageUrl }));
                        toast.success("Gambar berhasil diupload!");
                      } catch (err) {
                        console.error(err);
                        toast.error("Gagal mengupload gambar");
                        setFormData(prev => ({ ...prev, imageUrl: "" }));
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  
                  <div className={`w-full border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-all ${formData.imageUrl ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/10 bg-white/5 group-hover:border-indigo-500/50 group-hover:bg-indigo-500/5'}`}>
                    {formData.imageUrl ? (
                      <div className="relative w-full max-w-[200px] aspect-[3/4] rounded-lg overflow-hidden border border-white/10 shadow-lg">
                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">Ganti Foto</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-gray-400 group-hover:scale-110 transition-transform">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        </div>
                        <p className="text-white font-medium mb-1">Klik atau seret foto ke sini</p>
                        <p className="text-xs text-gray-500">Mendukung JPG, PNG, WEBP (Max 5MB)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1.5">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
              />
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">Archive Product</h4>
                <p className="text-sm text-gray-400 mt-0.5">Hide this product from the storefront without deleting it.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="isArchived"
                  checked={formData.isArchived}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl transition-colors font-medium shadow-lg shadow-indigo-500/20"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isLoading ? "Saving..." : "Update Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
