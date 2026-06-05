"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { User, Lock, Save, Loader2, Image as ImageIcon, CheckCircle, AlertCircle } from "lucide-react";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Profile Form
  const [profileData, setProfileData] = useState({
    name: "",
    imageUrl: ""
  });

  // Security Form
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (res.ok) {
          setProfileData({
            name: data.name || "",
            imageUrl: data.imageUrl || ""
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: "Profil berhasil diperbarui", type: "success" });
        // Update session so layout avatar changes immediately
        await update({
          ...session,
          user: {
            ...session?.user,
            name: data.name,
            image: data.imageUrl
          }
        });
      } else {
        setMessage({ text: data.error || "Gagal memperbarui profil", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Terjadi kesalahan sistem", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ text: "Konfirmasi password baru tidak cocok", type: "error" });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ text: "Password berhasil diubah", type: "success" });
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setMessage({ text: data.error || "Gagal mengubah password", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Terjadi kesalahan sistem", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Pengaturan Akun</h1>
        <p className="text-gray-400">Kelola profil pribadi dan keamanan akun admin Anda.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-px">
        <button
          onClick={() => { setActiveTab("profile"); setMessage(null); }}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all relative ${
            activeTab === "profile" ? "text-indigo-400" : "text-gray-400 hover:text-white"
          }`}
        >
          <User className="w-5 h-5" /> Profil Pribadi
          {activeTab === "profile" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full shadow-[0_0_10px_theme('colors.indigo.500')]" />
          )}
        </button>
        <button
          onClick={() => { setActiveTab("security"); setMessage(null); }}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all relative ${
            activeTab === "security" ? "text-indigo-400" : "text-gray-400 hover:text-white"
          }`}
        >
          <Lock className="w-5 h-5" /> Keamanan
          {activeTab === "security" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full shadow-[0_0_10px_theme('colors.indigo.500')]" />
          )}
        </button>
      </div>

      {/* Alert Message */}
      {message && (
        <div className={`p-4 rounded-xl flex items-center gap-3 backdrop-blur-md border animate-in fade-in slide-in-from-top-4 ${
          message.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
            : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          {message.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      {/* Profile Form */}
      {activeTab === "profile" && (
        <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in duration-500">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-indigo-500 animate-spin" /></div>
          ) : (
            <form onSubmit={handleProfileSubmit} className="space-y-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                
                {/* Avatar Preview */}
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-[#121212] shadow-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
                    {profileData.imageUrl ? (
                      <img src={profileData.imageUrl} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-white">{profileData.name?.charAt(0) || "A"}</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full">Preview</div>
                </div>

                {/* Form Fields */}
                <div className="flex-1 space-y-6 w-full">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">URL Foto Profil</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <ImageIcon className="h-5 w-5 text-gray-500" />
                      </div>
                      <input
                        type="url"
                        value={profileData.imageUrl}
                        onChange={(e) => setProfileData({...profileData, imageUrl: e.target.value})}
                        placeholder="https://..."
                        className="w-full bg-[#121212] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500">Paste link gambar (URL) untuk mengganti foto profil.</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0f0f0f] disabled:opacity-50 transition-all"
                >
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Security Form */}
      {activeTab === "security" && (
        <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-6 md:p-8 animate-in fade-in duration-500">
          <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-xl">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password Saat Ini</label>
              <input
                type="password"
                required
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            
            <div className="pt-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">Password Baru</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Konfirmasi Password Baru</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div className="pt-6 border-t border-white/10 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-3 font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0f0f0f] disabled:opacity-50 transition-all"
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
