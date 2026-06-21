"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  Target,
  Gift,
  Wallet,
  HeartHandshake,
  Plane,
  FileText,
  Settings,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  // Collapsible menu states
  const [expandedFinance, setExpandedFinance] = useState(false);
  const [expandedSocial, setExpandedSocial] = useState(false);
  const [expandedAnalytics, setExpandedAnalytics] = useState(false);

  // Group active checks
  const isFinanceActive =
    pathname === "/finance" ||
    pathname === "/pemasukan" ||
    pathname === "/pengeluaran" ||
    pathname === "/cash-fisik" ||
    pathname === "/saldo-digital" ||
    pathname === "/tabungan" ||
    pathname?.startsWith("/investasi");

  const isSocialActive =
    pathname === "/kondangan" ||
    pathname === "/kenangan" ||
    pathname === "/harga-pertemanan";

  const isAnalyticsActive =
    pathname === "/statistik" ||
    pathname === "/laporan";

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 z-30 transition-colors duration-300">
        {/* Header/Branding */}
        <div className="mb-6 select-none">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
              N
            </div>
            <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-50 dark:to-zinc-400">
              NEXAI OS
            </h1>
          </div>
          <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            AI-Powered Personal OS
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1 no-scrollbar">
          {/* Main Workspace section */}
          <span className="text-[9px] font-black uppercase text-zinc-400 dark:text-zinc-500 px-4 py-1.5 tracking-wider mt-2 mb-1 block">
            Workspace
          </span>

          <Link
            href="/workspace"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/workspace" || pathname === "/"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {(pathname === "/workspace" || pathname === "/") && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <LayoutDashboard className="w-4 h-4 text-current" />
            <span>Command Center</span>
          </Link>

          <Link
            href="/tasks"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/tasks"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/tasks" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <ListTodo className="w-4 h-4 text-current" />
            <span>Tasks</span>
          </Link>

          <Link
            href="/projects"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/projects"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/projects" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <FolderKanban className="w-4 h-4 text-current" />
            <span>Projects</span>
          </Link>

          <Link
            href="/goals"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/goals"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/goals" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Target className="w-4 h-4 text-current" />
            <span>Goals OS</span>
          </Link>

          <Link
            href="/wishlist"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/wishlist"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/wishlist" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Gift className="w-4 h-4 text-current" />
            <span>Wishlist</span>
          </Link>

          {/* Module Ecosystem Section */}
          <span className="text-[9px] font-black uppercase text-zinc-400 dark:text-zinc-500 px-4 py-1.5 tracking-wider mt-4 mb-1 block">
            Modules
          </span>

          {/* FINANCE GROUP */}
          <div className="flex flex-col">
            <button
              onClick={() => setExpandedFinance(!expandedFinance)}
              className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all w-full ${
                isFinanceActive
                  ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-950/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
              }`}
            >
              {isFinanceActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Wallet className="w-4 h-4 text-current" />
              <span className="flex-1 text-left">Finance</span>
              {expandedFinance ? (
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-zinc-400" />
              )}
            </button>
            <AnimatePresence>
              {expandedFinance && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden pl-7 flex flex-col gap-0.5 border-l border-zinc-100 dark:border-zinc-850 ml-6 mt-1"
                >
                  <Link
                    href="/finance"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/finance" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Dashboard Keuangan
                  </Link>
                  <Link
                    href="/pemasukan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/pemasukan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Pemasukan
                  </Link>
                  <Link
                    href="/pengeluaran"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/pengeluaran" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Pengeluaran
                  </Link>
                  <Link
                    href="/cash-fisik"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/cash-fisik" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Cash Fisik
                  </Link>
                  <Link
                    href="/saldo-digital"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/saldo-digital" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Saldo Digital
                  </Link>
                  <Link
                    href="/tabungan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/tabungan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Tabungan
                  </Link>
                  <Link
                    href="/investasi"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/investasi" || pathname === "/investasi/crypto" || pathname === "/investasi/saham-us" ? "text-violet-600 dark:text-violet-400 font-bold bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Investasi (Crypto & Saham)
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SOCIAL GROUP */}
          <div className="flex flex-col">
            <button
              onClick={() => setExpandedSocial(!expandedSocial)}
              className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all w-full ${
                isSocialActive
                  ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-950/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
              }`}
            >
              {isSocialActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <HeartHandshake className="w-4 h-4 text-current" />
              <span className="flex-1 text-left">Social</span>
              {expandedSocial ? (
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-zinc-400" />
              )}
            </button>
            <AnimatePresence>
              {expandedSocial && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden pl-7 flex flex-col gap-0.5 border-l border-zinc-100 dark:border-zinc-850 ml-6 mt-1"
                >
                  <Link
                    href="/kondangan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/kondangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Amplop Kondangan
                  </Link>
                  <Link
                    href="/kenangan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/kenangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Kenangan Sosial
                  </Link>
                  <Link
                    href="/harga-pertemanan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/harga-pertemanan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Harga Pertemanan
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* TRAVEL BUDGET */}
          <Link
            href="/travel"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/travel"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/travel" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Plane className="w-4 h-4 text-current" />
            <span>Travel Budget</span>
          </Link>

          {/* ANALYTICS GROUP */}
          <div className="flex flex-col">
            <button
              onClick={() => setExpandedAnalytics(!expandedAnalytics)}
              className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all w-full ${
                isAnalyticsActive
                  ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-950/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
              }`}
            >
              {isAnalyticsActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <FileText className="w-4 h-4 text-current" />
              <span className="flex-1 text-left">Analytics</span>
              {expandedAnalytics ? (
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-zinc-400" />
              )}
            </button>
            <AnimatePresence>
              {expandedAnalytics && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden pl-7 flex flex-col gap-0.5 border-l border-zinc-100 dark:border-zinc-850 ml-6 mt-1"
                >
                  <Link
                    href="/statistik"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/statistik" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Statistik
                  </Link>
                  <Link
                    href="/laporan"
                    className={`px-3 py-1.8 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/laporan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    Laporan
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SETTINGS */}
          <Link
            href="/pengaturan"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/pengaturan"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/pengaturan" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Settings className="w-4 h-4 text-current" />
            <span>Settings</span>
          </Link>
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
            { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
            { href: "/tasks", label: "Tasks", icon: ListTodo },
            { href: "/projects", label: "Projects", icon: FolderKanban },
            { href: "/finance", label: "Finance", icon: Wallet },
            { href: "/goals", label: "Goals", icon: Target },
            { href: "/wishlist", label: "Wishlist", icon: Gift },
            { href: "/pengaturan", label: "Setting", icon: Settings },
          ].map((item) => {
            const active = pathname === item.href || (item.href === "/workspace" && pathname === "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-w-[56px] flex-1 py-1.5 rounded-xl transition-all ${
                  active
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/30"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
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
            className="flex flex-col items-center justify-center gap-1 min-w-[45px] py-1.5 text-zinc-500 dark:text-zinc-400"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-zinc-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-zinc-500" />
            )}
            <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">Mode</span>
          </button>
        </div>
      </div>
    </>
  );
}
