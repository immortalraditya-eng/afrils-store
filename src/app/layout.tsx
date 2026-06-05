import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Afril's | Premium Muslim Apparel",
  description: "Eksklusivitas dan keanggunan dalam balutan busana muslim modern. Temukan koleksi gamis, hijab, dan baju koko premium dengan desain eksklusif.",
};

import { AuthProvider } from "@/providers/AuthProvider";
import { CommandPalette } from "@/components/CommandPalette";
import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.variable} font-sans antialiased selection:bg-[var(--color-primary-accent)]/30 selection:text-white min-h-screen flex flex-col bg-[#0a0a0a] overflow-x-hidden`}>
        <AuthProvider>
          {children}
          <CommandPalette />
          <Toaster theme="dark" position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
