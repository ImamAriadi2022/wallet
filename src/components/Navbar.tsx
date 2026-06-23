"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import Image from "next/image";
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
  ChevronDown,
  ChevronRight,
  Users,
  History,
  CreditCard,
  Shield,
  ShieldCheck,
  Lock,
  LogOut,
  Server,
  Cpu,
  Activity,
  MessageSquareText,
  MessageSquareQuote,
  Sparkles,
  User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, lockScreen, logout } = useApp();

  const isAdmin = currentUser.username === "admin";

  // Collapsible menu states for user navigation
  const [expandedFinance, setExpandedFinance] = useState(false);
  const [expandedSocial, setExpandedSocial] = useState(false);

  // Profile popup state
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Local state to track active admin tab based on window URL
  const searchParams = useSearchParams();
  const activeAdminTab = searchParams ? (searchParams.get("tab") || "dashboard") : "dashboard";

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

  // Group active checks for user navigation
  const isFinanceActive =
    pathname === "/finance" ||
    pathname === "/pemasukan" ||
    pathname === "/pengeluaran" ||
    pathname === "/cash-fisik" ||
    pathname === "/saldo-digital" ||
    pathname === "/tabungan" ||
    pathname === "/hutang-piutang" ||
    pathname?.startsWith("/investasi");

  const isSocialActive =
    pathname === "/kondangan" ||
    pathname === "/kenangan" ||
    pathname === "/harga-pertemanan";

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 z-30 transition-colors duration-300">
        {/* Header/Branding */}
        <div className="mb-6 select-none">
          {isAdmin ? (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center shadow-md overflow-hidden">
                <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
              </div>
              <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-50 to-zinc-400">
                Admin Console
              </h1>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center shadow-md overflow-hidden">
                <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
              </div>
              <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-50 to-zinc-400">
                NEXAI OS
              </h1>
            </div>
          )}
          <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-450 dark:text-zinc-500">
            {isAdmin ? "NEXAI System Control" : "AI-Powered Personal OS"}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1 no-scrollbar">
          {isAdmin ? (
            /* ADMIN SIDEBAR LINKS */
            <>
              <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-2 mb-1 block">
                System Control
              </span>

              {[
                { id: "dashboard", label: "Dashboard", href: "/admin?tab=dashboard", icon: LayoutDashboard },
                { id: "users", label: "Users Directory", href: "/admin?tab=users", icon: Users },
                { id: "subscriptions", label: "Subscriptions", href: "/admin?tab=subscriptions", icon: Gift },
                { id: "billing", label: "Billing Logs", href: "/admin?tab=billing", icon: CreditCard },
                { id: "payment-gateway", label: "Payment Gateway", href: "/admin?tab=payment-gateway", icon: Wallet },
                { id: "feature-flags", label: "Feature Flags", href: "/admin?tab=feature-flags", icon: Settings },
                { id: "ai-usage", label: "AI Usage Metrics", href: "/admin?tab=ai-usage", icon: Cpu },
                { id: "system-health", label: "System Health", href: "/admin?tab=system-health", icon: Server },
                { id: "analytics", label: "System Analytics", href: "/admin?tab=analytics", icon: Activity },
              ].map((tab) => {
                const active = pathname === "/admin" && activeAdminTab === tab.id;
                const Icon = tab.icon;

                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="active-indicator-admin"
                        className="absolute left-0 w-1 h-6 rounded-r bg-emerald-600 dark:bg-emerald-500"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className="w-4 h-4 text-current" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}

              <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">
                Feedback Center
              </span>

              {[
                { id: "feedback-center", label: "Feedback Overview", href: "/admin?tab=feedback-center", icon: MessageSquareText },
                { id: "testimonial-center", label: "Testimonial Center", href: "/admin?tab=testimonial-center", icon: MessageSquareQuote },
              ].map((tab) => {
                const active = pathname === "/admin" && activeAdminTab === tab.id;
                const Icon = tab.icon;

                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? "text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="active-indicator-admin"
                        className="absolute left-0 w-1 h-6 rounded-r bg-amber-600 dark:bg-amber-500"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className="w-4 h-4 text-current" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}

              <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">
                Profile & Security
              </span>

              {[
                { id: "profile", label: "Admin Profile", href: "/admin?tab=profile", icon: User },
              ].map((tab) => {
                const active = pathname === "/admin" && activeAdminTab === tab.id;
                const Icon = tab.icon;

                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="active-indicator-admin"
                        className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className="w-4 h-4 text-current" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </>
          ) : (
            /* USER SIDEBAR LINKS */
            <>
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
                    layoutId="active-indicator-user"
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
                    layoutId="active-indicator-user"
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
                    layoutId="active-indicator-user"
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
                    layoutId="active-indicator-user"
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
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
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
                      : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                  }`}
                >
                  {isFinanceActive && (
                    <motion.div
                      layoutId="active-indicator-user"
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
                        href="/hutang-piutang"
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                          pathname === "/hutang-piutang" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                        }`}
                      >
                        Hutang Piutang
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
                      ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-955/10"
                      : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                  }`}
                >
                  {isSocialActive && (
                    <motion.div
                      layoutId="active-indicator-user"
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
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/travel" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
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
                href="/teams"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname?.startsWith("/teams")
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname?.startsWith("/teams") && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Users className="w-4 h-4 text-current" />
                <span>Teams Workspace</span>
              </Link>

              <Link
                href="/activity"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname === "/activity"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/activity" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <History className="w-4 h-4 text-current" />
                <span>Activity Feed</span>
              </Link>

              {/* CAMPAIGNS */}
              <Link
                href="/campaigns"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname === "/campaigns"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/campaigns" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Sparkles className="w-4 h-4 text-current" />
                <span>Campaigns</span>
              </Link>

              {/* TESTIMONI */}
              <Link
                href="/testimoni"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname === "/testimoni"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/testimoni" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <MessageSquareQuote className="w-4 h-4 text-current" />
                <span>Testimoni</span>
              </Link>

              {/* TRUST CENTER */}
              <Link
                href="/trust"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname === "/trust"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/trust" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <ShieldCheck className="w-4 h-4 text-current" />
                <span>Trust Center</span>
              </Link>

              {/* SETTINGS */}
              <Link
                href="/pengaturan"
                className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  pathname === "/pengaturan"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                {pathname === "/pengaturan" && (
                  <motion.div
                    layoutId="active-indicator-user"
                    className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Settings className="w-4 h-4 text-current" />
                <span>Settings</span>
              </Link>
            </>
          )}
        </nav>

        {/* Footer with dynamic profile popup */}
        <div className="relative pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between mt-2" ref={menuRef}>
          {/* User profile detail trigger */}
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 select-none cursor-pointer group flex-1"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-bold text-xs text-white shadow-sm">
              {currentUser.avatar}
            </div>
            <div className="truncate max-w-[120px]">
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-205 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {currentUser.name}
              </p>
              <p className="text-[9px] text-zinc-405 dark:text-zinc-550 capitalize">
                {currentUser.plan} Plan
              </p>
            </div>
          </div>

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
          {isAdmin ? (
            /* ADMIN MOBILE BUTTONS */
            [
              { id: "dashboard", href: "/admin?tab=dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "campaigns", href: "/admin?tab=campaigns", label: "Campaigns", icon: Sparkles },
              { id: "users", href: "/admin?tab=users", label: "Users", icon: Users },
              { id: "subscriptions", href: "/admin?tab=subscriptions", label: "Subs", icon: Gift },
              { id: "feature-flags", href: "/admin?tab=feature-flags", label: "Flags", icon: Settings },
              { id: "system-health", href: "/admin?tab=system-health", label: "Health", icon: Server },
            ].map((item) => {
              const active = pathname === "/admin" && activeAdminTab === item.id;
              const Icon = item.icon;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-1 min-w-[56px] flex-1 py-1.5 rounded-xl transition-all ${
                    active
                      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-955/30"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-zinc-200"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      active
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-zinc-450 dark:text-zinc-500"
                    }`}
                  />
                  <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              );
            })
          ) : (
            /* USER MOBILE BUTTONS */
            [
              { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
              { href: "/tasks", label: "Tasks", icon: ListTodo },
              { href: "/projects", label: "Projects", icon: FolderKanban },
              { href: "/travel", label: "Travel", icon: Plane },
              { href: "/teams", label: "Teams", icon: Users },
              { href: "/campaigns", label: "Campaigns", icon: Sparkles },
              { href: "/testimoni", label: "Testimoni", icon: MessageSquareQuote },
              { href: "/trust", label: "Trust", icon: ShieldCheck },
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
                      ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-955/30"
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
            })
          )}

        </div>
      </div>
    </>
  );
}
