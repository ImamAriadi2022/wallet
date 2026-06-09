"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  HeartHandshake,
  Wallet,
  Smartphone,
  PiggyBank,
  BarChart3,
  Target,
  Plane,
  Scan,
  FileText,
  Settings,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pemasukan", label: "Pemasukan", icon: TrendingUp },
  { href: "/pengeluaran", label: "Pengeluaran", icon: TrendingDown },
  { href: "/kondangan", label: "Kondangan", icon: HeartHandshake },
  { href: "/cash-fisik", label: "Cash Fisik", icon: Wallet },
  { href: "/saldo-digital", label: "Saldo Digital", icon: Smartphone },
  { href: "/tabungan", label: "Tabungan", icon: PiggyBank },
  {
    href: "/investasi",
    label: "Investasi",
    icon: BarChart3,
    children: [
      { href: "/investasi/crypto", label: "Crypto" },
      { href: "/investasi/saham-us", label: "Saham US" },
    ],
  },
  { href: "/goals", label: "Financial Goals", icon: Target },
  { href: "/travel", label: "Travel Budget", icon: Plane },
  { href: "/ocr", label: "OCR Scanner", icon: Scan },
  { href: "/laporan", label: "Laporan", icon: FileText },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [expandedInvestasi, setExpandedInvestasi] = useState(false);

  const isInvestasiActive =
    pathname === "/investasi" ||
    pathname === "/investasi/crypto" ||
    pathname === "/investasi/saham-us";

  const isActive = (href: string) => {
    if (href === "/investasi") return isInvestasiActive;
    return pathname === href;
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 z-30 transition-colors duration-300">
        {/* Header/Branding */}
        <div className="mb-8 select-none">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              W
            </div>
            <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-50 dark:to-zinc-400">
              Wallet AI
            </h1>
          </div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Kelola Uang, Bangun Masa Depan
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1 no-scrollbar">
          {navItems.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            if (item.href === "/investasi") {
              return (
                <div key={item.href} className="flex flex-col">
                  <button
                    onClick={() => setExpandedInvestasi(!expandedInvestasi)}
                    className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all w-full ${
                      isInvestasiActive
                        ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    {isInvestasiActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 transition-transform ${
                        isInvestasiActive
                          ? "text-violet-600 dark:text-violet-400"
                          : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    />
                    <span className="flex-1 text-left">{item.label}</span>
                    {expandedInvestasi ? (
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </button>
                  <AnimatePresence>
                    {expandedInvestasi && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        {item.children?.map((child) => {
                          const childActive = pathname === child.href;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`flex items-center gap-3 pl-10 pr-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                childActive
                                  ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {child.label}
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    active
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer with Theme Toggle */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between mt-2">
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
          {[
            { href: "/", label: "Dashboard", icon: LayoutDashboard },
            { href: "/pemasukan", label: "Pemasukan", icon: TrendingUp },
            { href: "/pengeluaran", label: "Pengeluaran", icon: TrendingDown },
            { href: "/investasi", label: "Investasi", icon: BarChart3 },
            { href: "/goals", label: "Goals", icon: Target },
            { href: "/kondangan", label: "Kondangan", icon: HeartHandshake },
            { href: "/pengaturan", label: "Setting", icon: Settings },
          ].map((item) => {
            const active = pathname === item.href || (item.href === "/investasi" && isInvestasiActive);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-w-[64px] flex-1 py-1.5 rounded-xl transition-all ${
                  active
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/30"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
                <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </Link>
            );
          })}

          {/* Mobile Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex flex-col items-center justify-center gap-1 min-w-[50px] py-1.5 text-zinc-500 dark:text-zinc-400"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-zinc-400" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-500" />
            )}
            <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">Mode</span>
          </button>
        </div>
      </div>
    </>
  );
}
