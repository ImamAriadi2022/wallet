"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { 
  LayoutDashboard, 
  Milestone, 
  BarChart3, 
  Calendar, 
  Sparkles, 
  ClipboardList, 
  HeartHandshake,
  Sun,
  Moon
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/perjalanan", label: "Perjalanan", icon: Milestone },
  { href: "/statistik", label: "Statistik", icon: BarChart3 },
  { href: "/kalender", label: "Kalender", icon: Calendar },
  { href: "/kenangan", label: "Kenangan", icon: Sparkles },
  { href: "/ringkasan", label: "Ringkasan", icon: ClipboardList },
  { href: "/harga-pertemanan", label: "Harga Pertemanan", icon: HeartHandshake },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 z-30 transition-colors duration-300">
        {/* Header/Branding */}
        <div className="mb-8 select-none">
          <div className="flex items-center gap-2 mb-2">
            <img src="/logo-w-imam.png" alt="Logo" className="w-8 h-8 rounded-lg object-cover shadow-sm" />
            <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-50 dark:to-zinc-400">
              Dompet Kondangan
            </h1>
          </div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Setiap amplop punya cerita.
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive 
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20" 
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  isActive ? "text-violet-600 dark:text-violet-400" : "text-zinc-400 dark:text-zinc-500"
                }`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer with Theme Toggle */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2 select-none">
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center font-bold text-xs text-zinc-600 dark:text-zinc-400">
              I
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Imam Ariadi</p>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Administrator</p>
            </div>
          </div>
          
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* MOBILE FLOATING BOTTOM NAV BAR */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40">
        <div className="bg-white/80 dark:bg-zinc-950/85 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/80 shadow-2xl rounded-2xl p-2 flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-w-[72px] flex-1 py-1.5 rounded-xl transition-all ${
                  isActive 
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/30" 
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-violet-600 dark:text-violet-400" : "text-zinc-400 dark:text-zinc-500"}`} />
                <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">{item.label}</span>
              </Link>
            );
          })}
          
          {/* Mobile Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex flex-col items-center justify-center gap-1 min-w-[50px] py-1.5 text-zinc-500 dark:text-zinc-400"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-zinc-400" /> : <Moon className="w-4 h-4 text-zinc-500" />}
            <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">Mode</span>
          </button>
        </div>
      </div>
    </>
  );
}
