"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { ShoppingCart, X, Plus, Minus, Trash2 } from "lucide-react";
import Link from "next/link";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const cart = useCartStore();

  return (
    <>
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors duration-200 cursor-pointer flex items-center justify-center"
      >
        <ShoppingCart className="w-5 h-5" />
        {cart.getTotalItems() > 0 && (
          <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-md">
            {cart.getTotalItems()}
          </span>
        )}
      </button>

      {/* Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer Panel */}
      <div 
        className={`fixed top-0 right-0 h-[100dvh] w-full sm:w-[400px] bg-[#0f0f0f] border-l border-white/10 z-[101] transform transition-all duration-300 ease-in-out flex flex-col shadow-2xl ${
          isOpen ? "translate-x-0 opacity-100" : "translate-x-[110%] opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-400" />
            Keranjang Belanja
          </h2>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto min-h-0 p-6 space-y-4">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4">
              <ShoppingCart className="w-12 h-12 text-gray-700" />
              <p>Keranjang masih kosong</p>
            </div>
          ) : (
            cart.items.map((item, index) => (
              <div key={item.id || `cart-item-${index}`} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-20 h-24 bg-[#1a1a1a] rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 border border-white/5">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ShoppingCart className="w-8 h-8 text-gray-600" />
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-white line-clamp-1">
                      {item.name} {item.size && <span className="text-indigo-400 font-normal text-xs ml-1">(Size: {item.size})</span>}
                    </h3>
                    <p className="text-indigo-400 font-medium text-sm mt-1">
                      Rp {item.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 bg-black/40 rounded-lg p-1 border border-white/5">
                      <button 
                        onClick={() => cart.updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-medium w-4 text-center text-white">{item.quantity}</span>
                      <button 
                        onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button 
                      onClick={() => cart.removeItem(item.id)}
                      className="p-1.5 text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#0a0a0a] shrink-0">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-400">Total Belanja</span>
              <span className="text-xl font-bold text-white">
                Rp {cart.getTotalPrice().toLocaleString("id-ID")}
              </span>
            </div>
            <Link 
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition-all"
            >
              Checkout Sekarang
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
