import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppChrome } from "@/components/app-chrome";
import { Navbar } from "@/components/navbar";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FlightPulse 航脉 | 特价机票发现",
  description: "发现全球特价机票，把握每一次出发的脉搏。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className={inter.className}>
        <Providers>
          <AppChrome />
          <Navbar />
          <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
