"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Star, Image as ImageIcon, Loader2, Info } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  colorCode: string | null;
  isFeatured: boolean;
  _count?: { products: number };
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    imageUrl: "",
    colorCode: "#6366f1",
    isFeatured: false
  });

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (!data.error) setCategories(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenDrawer = (cat?: Category) => {
    if (cat) {
      setEditingId(cat.id);
      setFormData({
        name: cat.name,
        description: cat.description || "",
        imageUrl: cat.imageUrl || "",
        colorCode: cat.colorCode || "#6366f1",
        isFeatured: cat.isFeatured
      });
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        imageUrl: "",
        colorCode: "#6366f1",
        isFeatured: false
      });
    }
    setIsDrawerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        setIsDrawerOpen(false);
        fetchCategories();
      } else {
        alert(data.error || "Gagal menyimpan kategori");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan sistem");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus kategori ini? Pastikan tidak ada produk di dalamnya.")) return;
    
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      
      if (res.ok) {
        fetchCategories();
      } else {
        alert(data.error || "Gagal menghapus kategori");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative min-h-[80vh]">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Manajemen Kategori</h1>
          <p className="text-gray-400">Desain koleksi Anda dengan identitas visual yang memukau.</p>
        </div>
        <button 
          onClick={() => handleOpenDrawer()}
          className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-xl hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 shadow-lg shadow-indigo-500/30 overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          <Plus className="w-5 h-5 relative z-10" />
          <span className="relative z-10">Kategori Baru</span>
        </button>
      </div>

      {/* Grid Content */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Tags className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">Belum Ada Kategori</h3>
          <p className="text-gray-400 max-w-md mx-auto">Mulai kelompokkan produk eksklusif Anda dengan membuat kategori pertama yang menarik.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div 
              key={cat.id} 
              className="group relative h-64 rounded-3xl overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
              style={{ boxShadow: `0 0 40px ${cat.colorCode || '#6366f1'}15` }}
            >
              {/* Background Image / Color */}
              <div className="absolute inset-0 bg-[#121212]">
                {cat.imageUrl ? (
                  <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover opacity-40 group-hover:opacity-30 transition-opacity duration-500" />
                ) : (
                  <div className="w-full h-full opacity-20" style={{ background: `linear-gradient(135deg, ${cat.colorCode || '#6366f1'}, transparent)` }} />
                )}
              </div>
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

              {/* Badges */}
              <div className="absolute top-4 right-4 flex gap-2">
                {cat.isFeatured && (
                  <span className="bg-yellow-500/20 text-yellow-400 p-1.5 rounded-lg backdrop-blur-md border border-yellow-500/30">
                    <Star className="w-4 h-4 fill-yellow-400" />
                  </span>
                )}
                <span className="bg-white/10 text-white px-3 py-1 text-xs font-medium rounded-lg backdrop-blur-md border border-white/10">
                  {cat._count?.products || 0} Produk
                </span>
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-4 h-4 rounded-full shadow-[0_0_10px_currentColor]" style={{ color: cat.colorCode || '#6366f1', backgroundColor: cat.colorCode || '#6366f1' }} />
                  <h3 className="text-xl font-bold text-white tracking-wide">{cat.name}</h3>
                </div>
                {cat.description && (
                  <p className="text-gray-300 text-sm line-clamp-2 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                    {cat.description}
                  </p>
                )}
                
                {/* Actions Hover */}
                <div className="flex items-center gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                  <button 
                    onClick={() => handleOpenDrawer(cat)}
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(cat.id)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl backdrop-blur-md border border-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Glassmorphism Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsDrawerOpen(false)}
          />
          
          {/* Drawer Panel */}
          <div className="relative w-full max-w-md h-full bg-[#0a0a0a]/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-bold text-white">
                {editingId ? "Edit Kategori" : "Kategori Baru"}
              </h2>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-gray-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="categoryForm" onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nama Kategori *</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="mis: Gamis Premium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Deskripsi Kategori</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                    placeholder="Tuliskan kesan eksklusif dari kategori ini..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Warna Aksen (Hex Code)</label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="color"
                      value={formData.colorCode}
                      onChange={(e) => setFormData({...formData, colorCode: e.target.value})}
                      className="w-12 h-12 rounded-xl bg-transparent border-0 cursor-pointer p-0"
                    />
                    <input
                      type="text"
                      value={formData.colorCode}
                      onChange={(e) => setFormData({...formData, colorCode: e.target.value})}
                      className="flex-1 bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <Info className="w-3 h-3" /> Warna ini akan menjadi aura/cahaya dari card bento.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Cover Image URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <ImageIcon className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                      className="w-full bg-[#121212] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="https://..."
                    />
                  </div>
                  {formData.imageUrl && (
                    <div className="mt-3 relative h-32 rounded-xl overflow-hidden border border-white/10">
                      <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.isFeatured}
                        onChange={(e) => setFormData({...formData, isFeatured: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Jadikan Featured</p>
                      <p className="text-xs text-gray-400">Kategori ini akan di-highlight (ikon bintang).</p>
                    </div>
                  </label>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-white/10 bg-black/50">
              <button
                type="submit"
                form="categoryForm"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Simpan Kategori"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS for scrollbar and animations */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}} />
    </div>
  );
}
