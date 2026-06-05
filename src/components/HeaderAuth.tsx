"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Loader2, User } from "lucide-react";

export function HeaderAuth() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center p-2">
        <Loader2 className="h-4 w-4 text-gray-500 animate-spin" />
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex items-center gap-3 md:pl-2 md:border-l border-white/10">
        {(session.user as any)?.role === "admin" ? (
          <Link 
            href="/dashboard"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors duration-200 hidden md:inline-block"
          >
            Dashboard Admin
          </Link>
        ) : (
          <Link 
            href="/my-orders"
            className="text-sm font-medium text-gray-300 hover:text-white transition-colors duration-200 hidden md:inline-block"
          >
            Pesanan
          </Link>
        )}
        <div className="flex items-center gap-2 bg-white/5 rounded-full p-1 pr-2 md:pr-4 border border-white/5">
          <Link href="/profile" className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-lg cursor-pointer hover:scale-105 transition-transform">
            {session.user?.name?.charAt(0).toUpperCase() || "U"}
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-xs font-medium text-gray-400 hover:text-white transition-colors duration-200 cursor-pointer hidden md:block"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Auth Icon */}
      <Link
        href="/login"
        className="md:hidden p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors flex items-center justify-center"
      >
        <User className="w-5 h-5" />
      </Link>
      
      {/* Desktop Auth Button */}
      <Link
        href="/login"
        className="hidden md:flex text-sm font-medium bg-white text-black px-5 py-2 rounded-full hover:bg-gray-200 transition-colors duration-200 cursor-pointer ml-2"
      >
        Sign In
      </Link>
    </>
  );
}
