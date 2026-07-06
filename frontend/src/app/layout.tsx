import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rent Tracker - Premium Rental Management System",
  description: "Track rooms by floor, manage active/left tenants, allocate rent payments chronologically or manually, and monitor outstanding dues.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-zinc-950 text-zinc-100 antialiased">
      <body className={`${inter.className} min-h-full flex flex-col md:flex-row`}>
        <Sidebar />
        <main className="flex-1 pl-0 pt-16 pb-20 md:pl-64 md:pt-0 md:pb-0 min-h-screen bg-zinc-950/95 text-zinc-100">
          <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
