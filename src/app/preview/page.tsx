"use client";

import { useState } from "react";
import { RotateCw, Smartphone, Monitor } from "lucide-react";
import Link from "next/link";

export default function PreviewSimulator() {
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeUrl, setIframeUrl] = useState("/");

  const handleRefresh = () => {
    setIframeKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans overflow-hidden">
      {/* Dev Tools Header */}
      <header className="h-16 border-b border-white/10 bg-[#0f0f0f] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Afril's DevTools
          </Link>
          <div className="h-6 w-px bg-white/20 mx-2" />
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Smartphone className="w-4 h-4 text-indigo-400" />
            <span>iPhone 17 Pro Max Simulator</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-black/50 border border-white/10 rounded-full px-4 py-1.5 flex items-center gap-2 w-64">
            <span className="text-gray-500 text-xs">URL</span>
            <input 
              type="text" 
              value={iframeUrl} 
              onChange={(e) => setIframeUrl(e.target.value)}
              className="bg-transparent text-sm text-gray-300 focus:outline-none w-full"
            />
          </div>
          <button 
            onClick={handleRefresh}
            className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors flex items-center justify-center gap-2"
            title="Force Refresh Simulator"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <Link href="/" className="ml-4 flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors">
            <Monitor className="w-4 h-4" />
            Keluar
          </Link>
        </div>
      </header>

      {/* Simulator Workspace */}
      <main className="flex-1 overflow-auto flex items-center justify-center p-8 relative bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_100%)]">
        
        {/* Hardware Frame (iPhone 17 Pro Max Dimensions: 430 x 932) */}
        <div className="relative shadow-2xl shadow-indigo-500/10 transform scale-[0.7] lg:scale-[0.8] xl:scale-90 2xl:scale-100 origin-center">
          
          {/* Metal Bezel */}
          <div className="w-[430px] h-[932px] rounded-[55px] bg-[#1a1a1a] p-[12px] shadow-[inset_0_0_10px_rgba(255,255,255,0.2),0_0_40px_rgba(0,0,0,0.8)] relative border border-[#333]">
            
            {/* Volume Buttons (Left) */}
            <div className="absolute -left-[3px] top-[180px] w-[3px] h-[30px] bg-[#333] rounded-l-md" />
            <div className="absolute -left-[3px] top-[230px] w-[3px] h-[60px] bg-[#333] rounded-l-md" />
            <div className="absolute -left-[3px] top-[300px] w-[3px] h-[60px] bg-[#333] rounded-l-md" />
            
            {/* Side Button (Right) */}
            <div className="absolute -right-[3px] top-[260px] w-[3px] h-[90px] bg-[#333] rounded-r-md" />

            {/* Screen Glass */}
            <div className="relative w-full h-full bg-black rounded-[43px] overflow-hidden">
              
              {/* Dynamic Island */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-black rounded-full z-50 flex items-center justify-between px-2 shadow-[0_0_1px_rgba(255,255,255,0.2)]">
                {/* Camera lens */}
                <div className="w-3 h-3 rounded-full bg-[#111] shadow-[inset_0_0_2px_rgba(255,255,255,0.1)] opacity-80" />
                {/* Sensor */}
                <div className="w-2 h-2 rounded-full bg-[#111]" />
              </div>

              {/* Status Bar Fake Overlay (Time/Battery) - Only visible if iframe doesn't cover top completely, but iframe covers it.
                  Usually websites don't cover the status bar unless it's a PWA. We'll leave it simple. */}

              {/* The Iframe */}
              <iframe 
                key={iframeKey}
                src={iframeUrl}
                className="w-full h-full border-none bg-[#0a0a0a]"
                title="Simulator App"
                style={{
                  /* Custom scrollbar for iframe if supported by some browsers, otherwise relies on OS */
                  scrollbarWidth: 'none',
                }}
              />
            </div>
          </div>
          
          {/* Reflection Effect */}
          <div className="absolute inset-0 rounded-[55px] bg-gradient-to-tr from-white/[0.03] to-transparent pointer-events-none" />
        </div>
      </main>
    </div>
  );
}
