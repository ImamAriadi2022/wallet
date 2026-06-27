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
  Settings,
  ChevronDown,
  ChevronRight,
  Users,
  History,
  CreditCard,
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
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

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
      <aside className={cn("hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r p-6 z-30 transition-colors duration-300", colors.border.light, colors.background.card)}>
        {/* Header/Branding */}
        <div className="mb-6 select-none">
          {isAdmin ? (
            <div className="flex items-center gap-2 mb-2">
              <div className={cn("w-8 h-8 bg-zinc-900 flex items-center justify-center overflow-hidden", radius.lg, shadows.md)}>
                <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
              </div>
              <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-50 to-zinc-400">
                Admin Console
              </h1>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-2">
              <div className={cn("w-8 h-8 bg-zinc-900 flex items-center justify-center overflow-hidden", radius.lg, shadows.md)}>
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
                    className={cn(
                      "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                      radius.xl,
                      active
                        ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    )}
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
                    className={cn(
                      "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                      radius.xl,
                      active
                        ? "text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    )}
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
                    className={cn(
                      "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                      radius.xl,
                      active
                        ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                    )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/workspace" || pathname === "/"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/tasks"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/projects"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/goals"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/wishlist"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                  className={cn(
                    "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all w-full",
                    radius.xl,
                    isFinanceActive
                      ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-950/10"
                      : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                  )}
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
                    <ChevronDown className={cn("w-3 h-3", colors.text.muted)} />
                  ) : (
                    <ChevronRight className={cn("w-3 h-3", colors.text.muted)} />
                  )}
                </button>
                <AnimatePresence>
                  {expandedFinance && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className={cn("overflow-hidden pl-7 flex flex-col gap-0.5 border-l ml-6 mt-1", "border-zinc-100 dark:border-zinc-850")}
                    >
                      <Link
                        href="/finance"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/finance" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Dashboard Keuangan
                      </Link>
                      <Link
                        href="/pemasukan"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/pemasukan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Pemasukan
                      </Link>
                      <Link
                        href="/pengeluaran"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/pengeluaran" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Pengeluaran
                      </Link>
                      <Link
                        href="/cash-fisik"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/cash-fisik" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Cash Fisik
                      </Link>
                      <Link
                        href="/saldo-digital"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/saldo-digital" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Saldo Digital
                      </Link>
                      <Link
                        href="/tabungan"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/tabungan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Tabungan
                      </Link>
                      <Link
                        href="/hutang-piutang"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/hutang-piutang" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Hutang Piutang
                      </Link>
                      <Link
                        href="/investasi"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/investasi" || pathname === "/investasi/crypto" || pathname === "/investasi/saham-us" ? "text-violet-600 dark:text-violet-400 font-bold bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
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
                  className={cn(
                    "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all w-full",
                    radius.xl,
                    isSocialActive
                      ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-955/10"
                      : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                  )}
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
                    <ChevronDown className={cn("w-3 h-3", colors.text.muted)} />
                  ) : (
                    <ChevronRight className={cn("w-3 h-3", colors.text.muted)} />
                  )}
                </button>
                <AnimatePresence>
                  {expandedSocial && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className={cn("overflow-hidden pl-7 flex flex-col gap-0.5 border-l ml-6 mt-1", "border-zinc-100 dark:border-zinc-850")}
                    >
                      <Link
                        href="/kondangan"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/kondangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Amplop Kondangan
                      </Link>
                      <Link
                        href="/kenangan"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/kenangan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Kenangan Sosial
                      </Link>
                      <Link
                        href="/harga-pertemanan"
                        className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg, pathname === "/harga-pertemanan" ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405")}
                      >
                        Harga Pertemanan
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/travel"
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/travel"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname?.startsWith("/teams")
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/activity"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/campaigns"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/testimoni"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/trust"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all",
                  radius.xl,
                  pathname === "/pengaturan"
                    ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20"
                    : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                )}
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
        <div className={cn("relative pt-4 border-t flex items-center justify-between mt-2", "border-zinc-100 dark:border-zinc-900")} ref={menuRef}>
          {/* User profile detail trigger */}
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 select-none cursor-pointer group flex-1"
          >
            <div className={cn("w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-bold text-xs text-white", radius.full, shadows.sm)}>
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
                className={cn("absolute bottom-14 left-0 w-full p-2.5 z-55 space-y-1", "bg-white dark:bg-zinc-900", "border border-zinc-200 dark:border-zinc-800", radius["2xl"], shadows.modal)}
              >
                <Link
                  href="/profile"
                  onClick={() => setShowProfileMenu(false)}
                  className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold transition-colors", radius.xl, "text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-950/60")}
                >
                  <Users className={cn("w-3.5 h-3.5", colors.text.muted)} />
                  <span>Lihat Profil</span>
                </Link>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    lockScreen();
                  }}
                  className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold transition-colors text-left", radius.xl, "text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-955/60")}
                >
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Kunci Sistem</span>
                </button>

                <div className={cn("border-t my-1", "border-zinc-100 dark:border-zinc-850")} />

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-red-500 transition-colors text-left", radius.xl, "hover:bg-red-500/5")}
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
        <div className={cn("backdrop-blur-xl p-2 flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth", colors.background.header, "border border-zinc-200/50 dark:border-zinc-800/80", shadows.modal, radius["2xl"])}>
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
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 min-w-[56px] flex-1 py-1.5 transition-all",
                    radius.xl,
                    active
                      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-955/30"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-zinc-200"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-3.5 h-3.5",
                      active
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-zinc-450 dark:text-zinc-500"
                    )}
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
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 min-w-[56px] flex-1 py-1.5 transition-all",
                    radius.xl,
                    active
                      ? "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-955/30"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-zinc-200"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-3.5 h-3.5",
                      active
                        ? "text-violet-600 dark:text-violet-400"
                        : "text-zinc-450 dark:text-zinc-500"
                    )}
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
