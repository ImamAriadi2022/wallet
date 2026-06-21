"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useApp } from "@/context/AppContext";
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
  Brain,
  Users,
  Bell,
  History,
  CreditCard,
  Shield,
  Lock,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { currentUser, lockScreen, logout } = useApp();

  // Collapsible menu states
  const [expandedFinance, setExpandedFinance] = useState(false);
  const [expandedSocial, setExpandedSocial] = useState(false);
  const [expandedAnalytics, setExpandedAnalytics] = useState(false);

  // Profile popup state
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Click outside helper
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
          <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-450 dark:text-zinc-500">
            AI-Powered Personal OS
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1 no-scrollbar">
          {/* Main Workspace section */}
          <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-2 mb-1 block">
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Gift className="w-4 h-4 text-current" />
            <span>Wishlist</span>
          </Link>

          {/* Module Ecosystem Section */}
          <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">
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
                  transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/finance" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Dashboard Keuangan
                  </Link>
                  <Link
                    href="/pemasukan"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/pemasukan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Pemasukan
                  </Link>
                  <Link
                    href="/pengeluaran"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/pengeluaran" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Pengeluaran
                  </Link>
                  <Link
                    href="/cash-fisik"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/cash-fisik" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Cash Fisik
                  </Link>
                  <Link
                    href="/saldo-digital"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/saldo-digital" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Saldo Digital
                  </Link>
                  <Link
                    href="/tabungan"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/tabungan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Tabungan
                  </Link>
                  <Link
                    href="/investasi"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/investasi" || pathname === "/investasi/crypto" || pathname === "/investasi/saham-us" ? "text-violet-600 dark:text-violet-400 font-bold bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Investasi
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
                  transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/kondangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Amplop Kondangan
                  </Link>
                  <Link
                    href="/kenangan"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/kenangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Kenangan Sosial
                  </Link>
                  <Link
                    href="/harga-pertemanan"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/harga-pertemanan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Harga Pertemanan
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Plane className="w-4 h-4 text-current" />
            <span>Travel Budget</span>
          </Link>

          {/* NEXAI OS ENGINE ECOSYSTEM */}
          <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">
            NEXAI OS Engine
          </span>

          <Link
            href="/ai"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/ai"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/ai" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Brain className="w-4 h-4 text-current text-violet-500" />
            <span>AI Center</span>
          </Link>

          <Link
            href="/teams"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname?.startsWith("/teams")
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname?.startsWith("/teams") && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Users className="w-4 h-4 text-current" />
            <span>Teams Workspace</span>
          </Link>

          <Link
            href="/notifications"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/notifications"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/notifications" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Bell className="w-4 h-4 text-current" />
            <span>Notifications</span>
          </Link>

          <Link
            href="/activity"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/activity"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/activity" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <History className="w-4 h-4 text-current" />
            <span>Activity Feed</span>
          </Link>

          <Link
            href="/billing"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/billing"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/billing" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <CreditCard className="w-4 h-4 text-current" />
            <span>Billing Plans</span>
          </Link>

          <Link
            href="/admin"
            className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              pathname === "/admin"
                ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
            }`}
          >
            {pathname === "/admin" && (
              <motion.div
                layoutId="active-indicator"
                className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Shield className="w-4 h-4 text-current text-emerald-500" />
            <span>Admin Center</span>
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
                  transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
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
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/statistik" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                    }`}
                  >
                    Statistik
                  </Link>
                  <Link
                    href="/laporan"
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                      pathname === "/laporan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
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
                transition={{ type: "spring" as const, stiffness: 380, damping: 30 }}
              />
            )}
            <Settings className="w-4 h-4 text-current" />
            <span>Settings</span>
          </Link>
        </nav>

        {/* Footer with dynamic profile popup */}
        <div className="relative pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between mt-2" ref={menuRef}>
          
          {/* User profile detail trigger */}
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 select-none cursor-pointer group flex-1"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-sm">
              {currentUser.avatar}
            </div>
            <div className="truncate max-w-[120px]">
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {currentUser.name}
              </p>
              <p className="text-[9px] text-zinc-405 dark:text-zinc-550 capitalize">
                {currentUser.plan} Plan
              </p>
            </div>
          </div>

          {/* Theme switcher button */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* POPUP: Profile Action menu */}
          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-14 left-0 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-2.5 shadow-2xl z-55 space-y-1"
              >
                <Link
                  href="/profile"
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-950/60 transition-colors"
                >
                  <Users className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Lihat Profil</span>
                </Link>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    lockScreen();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-955/60 transition-colors text-left"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Kunci Sistem</span>
                </button>

                <div className="border-t border-zinc-100 dark:border-zinc-850 my-1" />

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold text-red-500 hover:bg-red-500/5 transition-colors text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out (Keluar)</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* MOBILE FLOATING BOTTOM NAV BAR */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40">
        <div className="bg-white/80 dark:bg-zinc-950/85 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/80 shadow-2xl rounded-2xl p-2 flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth">
          {[
            { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
            { href: "/tasks", label: "Tasks", icon: ListTodo },
            { href: "/projects", label: "Projects", icon: FolderKanban },
            { href: "/ai", label: "AI Center", icon: Brain },
            { href: "/teams", label: "Teams", icon: Users },
            { href: "/notifications", label: "Alerts", icon: Bell },
            { href: "/activity", label: "Logs", icon: History },
            { href: "/billing", label: "Plans", icon: CreditCard },
            { href: "/admin", label: "Admin", icon: Shield },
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
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-zinc-450 dark:text-zinc-500"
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
              <Moon className="w-3.5 h-3.5 text-zinc-550" />
            )}
            <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">Mode</span>
          </button>
        </div>
      </div>
    </>
  );
}
