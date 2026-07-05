"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Home, 
  Users, 
  Receipt, 
  Building2
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Rooms & Floors", href: "/rooms", icon: Home },
  { name: "Tenants", href: "/tenants", icon: Users },
  { name: "Payments & Dues", href: "/payments", icon: Receipt },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col glass-panel border-r border-zinc-800">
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
        <div className="rounded-lg bg-zinc-900/50 p-3 border border-zinc-800/50">
          <p className="text-xs font-semibold text-zinc-400">Logged in as</p>
          <p className="text-sm font-medium text-white truncate">House Owner</p>
        </div>
      </div>
    </aside>
  );
}
