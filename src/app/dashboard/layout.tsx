"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  ShoppingCart, 
  Users, 
  Settings,
  LogOut,
  Menu,
  Home,
  Sparkles,
  Shirt,
  ShoppingBag,
  MessageSquare,
} from "lucide-react";
import { useState } from "react";
import NotificationBell from "@/components/NotificationBell";

const sidebarLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/dashboard/products", icon: Package },
  { name: "Categories", href: "/dashboard/categories", icon: Tags },
  { name: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
  { name: "Customers", href: "/dashboard/customers", icon: Users },
  { name: "Live Chat", href: "/dashboard/chats", icon: MessageSquare },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

const storeLinks = [
  { name: "Beranda", href: "/", icon: Home },
  { name: "Koleksi Baru", href: "/koleksi", icon: Sparkles },
  { name: "Gamis", href: "/gamis", icon: ShoppingBag },
  { name: "Koko", href: "/koko", icon: Shirt },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex text-white font-sans">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? "w-64" : "w-20"
        } flex-shrink-0 sticky top-0 h-screen transition-all duration-300 ease-in-out border-r border-white/10 bg-[#0f0f0f] flex flex-col`}
      >
        <div className="h-16 flex items-center justify-center border-b border-white/10 px-4">
          {isSidebarOpen ? (
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              Afril's Admin
            </h1>
          ) : (
            <h1 className="text-xl font-bold text-indigo-400">A.</h1>
          )}
        </div>

        <nav className="flex-1 py-6 px-3 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <p className={`px-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider ${!isSidebarOpen && "hidden"}`}>Admin Panel</p>
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || pathname.startsWith(link.href + "/");

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? "bg-indigo-600/10 text-indigo-400" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                  title={!isSidebarOpen ? link.name : ""}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-indigo-400" : "group-hover:text-white transition-colors"}`} />
                  {isSidebarOpen && <span className="font-medium text-sm">{link.name}</span>}
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className={`px-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider ${!isSidebarOpen && "hidden"}`}>Lihat Toko</p>
            {storeLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? "bg-rose-500/10 text-rose-400" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                  title={!isSidebarOpen ? link.name : ""}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-rose-400" : "group-hover:text-white transition-colors"}`} />
                  {isSidebarOpen && <span className="font-medium text-sm">{link.name}</span>}
                </Link>
              );
            })}
          </div>
        </nav>


      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-[#0f0f0f]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <span className="text-sm text-gray-400">Welcome back, </span>
              <span className="text-sm font-semibold text-white">{session?.user?.name || "Admin"}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Logout</span>
            </button>
            
            <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
            
            <NotificationBell />
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-indigo-500/20 overflow-hidden border border-white/10">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold">{session?.user?.name?.charAt(0) || "A"}</span>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
