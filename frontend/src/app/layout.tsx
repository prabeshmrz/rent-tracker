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
      <body className={`${inter.className} min-h-full flex`}>
        <Sidebar />
        <main className="flex-1 pl-64 min-h-screen bg-zinc-950/95 text-zinc-100">
          <div className="mx-auto max-w-7xl px-8 py-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
