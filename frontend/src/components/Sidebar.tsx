"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Home, 
  Users, 
  Receipt, 
  Building2,
  Droplet,
  User
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Rooms", href: "/rooms", icon: Home },
  { name: "Tenants", href: "/tenants", icon: Users },
  { name: "Water Tracker", href: "/water", icon: Droplet },
  { name: "Payments", href: "/payments", icon: Receipt },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar: hidden on mobile, visible on md and up */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-20 w-64 flex-col glass-panel border-r border-zinc-800">
        <div className="flex h-16 items-center gap-2 px-6 border-b border-zinc-800/50">
          <Building2 className="h-6 w-6 text-emerald-500 animate-pulse" />
          <span className="text-lg font-bold tracking-tight text-white">
            Rent<span className="text-emerald-500">Tracker</span>
          </span>
        </div>
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-500 pl-2.5"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-emerald-400" : "text-zinc-400 group-hover:text-zinc-300"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-zinc-800/50">
          <div className="rounded-lg bg-zinc-900/50 p-3 border border-zinc-800/50 flex items-center gap-3">
            <div className="bg-emerald-500/10 p-1.5 rounded-lg border border-emerald-500/20">
              <User className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-400">Logged in as</p>
              <p className="text-sm font-medium text-white truncate">House Owner</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar: visible on mobile, hidden on md and up */}
      <header className="fixed top-0 left-0 right-0 h-16 md:hidden flex items-center justify-between px-4 z-20 glass-panel border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-500 animate-pulse" />
          <span className="text-base font-bold tracking-tight text-white">
            Rent<span className="text-emerald-500">Tracker</span>
          </span>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900/80 px-3 py-1 rounded-full border border-zinc-850">
          <User className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-xs font-semibold text-zinc-300">House Owner</span>
        </div>
      </header>

      {/* Mobile Bottom Bar (Icon Only Nav): visible on mobile, hidden on md and up */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 md:hidden flex items-center justify-around z-20 glass-panel border-t border-zinc-800/50 px-2 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-center p-2 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "text-zinc-550 hover:text-zinc-200"
              }`}
              title={item.name}
            >
              <Icon className="h-5.5 w-5.5" />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
