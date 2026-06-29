"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard, ListTodo, FolderKanban, Target, Gift, Wallet,
  HeartHandshake, Plane, Settings, ChevronDown, ChevronRight, Users,
  History, CreditCard, ShieldCheck, Server, Cpu, Activity,
  MessageSquareText, MessageSquareQuote, Sparkles, User
} from "lucide-react"
import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"

interface Props {
  isAdmin: boolean
}

function NavLink({ href, icon: Icon, label, active, activeColor = "violet" }: {
  href: string; icon: any; label: string; active: boolean; activeColor?: string
}) {
  const colorMap: Record<string, string> = {
    violet: "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/20",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20",
  }
  return (
    <Link href={href}
      className={cn(
        "group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all", radius.xl,
        active ? colorMap[activeColor] || colorMap.violet
          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
      )}
    >
      {active && (
        <motion.div layoutId="active-indicator"
          className={cn("absolute left-0 w-1 h-6 rounded-r", activeColor === "emerald" ? "bg-emerald-600 dark:bg-emerald-500" : activeColor === "amber" ? "bg-amber-600 dark:bg-amber-500" : "bg-violet-600 dark:bg-violet-500")}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <Icon className="w-4 h-4 text-current" />
      <span>{label}</span>
    </Link>
  )
}

export default function SidebarMenu({ isAdmin }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeAdminTab = searchParams ? (searchParams.get("tab") || "dashboard") : "dashboard"

  const [expandedFinance, setExpandedFinance] = useState(false)
  const [expandedSocial, setExpandedSocial] = useState(false)

  const isFinanceActive =
    pathname === "/finance" || pathname === "/pemasukan" || pathname === "/pengeluaran" ||
    pathname === "/cash-fisik" || pathname === "/saldo-digital" || pathname === "/tabungan" ||
    pathname === "/hutang-piutang" || pathname?.startsWith("/investasi")

  const isSocialActive =
    pathname === "/kondangan" || pathname === "/kenangan" || pathname === "/harga-pertemanan"

  if (isAdmin) {
    return (
      <>
        <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-2 mb-1 block">System Control</span>
        {[
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { id: "users", label: "Users Directory", icon: Users },
          { id: "subscriptions", label: "Subscriptions", icon: Gift },
          { id: "billing", label: "Billing Logs", icon: CreditCard },
          { id: "payment-gateway", label: "Payment Gateway", icon: Wallet },
          { id: "feature-flags", label: "Feature Flags", icon: Settings },
          { id: "ai-usage", label: "AI Usage Metrics", icon: Cpu },
          { id: "system-health", label: "System Health", icon: Server },
          { id: "analytics", label: "System Analytics", icon: Activity },
        ].map(tab => (
          <NavLink key={tab.id} href={`/admin?tab=${tab.id}`} icon={tab.icon} label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id} activeColor="emerald" />
        ))}

        <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">Feedback Center</span>
        {[
          { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
          { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
        ].map(tab => (
          <NavLink key={tab.id} href={`/admin?tab=${tab.id}`} icon={tab.icon} label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id} activeColor="amber" />
        ))}

        <span className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">Profile & Security</span>
        {[{ id: "profile", label: "Admin Profile", icon: User }].map(tab => (
          <NavLink key={tab.id} href={`/admin?tab=${tab.id}`} icon={tab.icon} label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id} activeColor="violet" />
        ))}
      </>
    )
  }

  return (
    <>
      <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-2 mb-1 block">Workspace</span>

      <NavLink href="/workspace" icon={LayoutDashboard} label="Command Center"
        active={pathname === "/workspace" || pathname === "/"} />
      <NavLink href="/tasks" icon={ListTodo} label="Tasks" active={pathname === "/tasks"} />
      <NavLink href="/projects" icon={FolderKanban} label="Projects" active={pathname === "/projects"} />
      <NavLink href="/goals" icon={Target} label="Goals OS" active={pathname === "/goals"} />
      <NavLink href="/wishlist" icon={Gift} label="Wishlist" active={pathname === "/wishlist"} />

      <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">Modules</span>

      {/* Finance */}
      <div className="flex flex-col">
        <button onClick={() => setExpandedFinance(!expandedFinance)}
          className={cn("group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all w-full", radius.xl,
            isFinanceActive ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-950/10"
              : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
          )}>
          {isFinanceActive && (
            <motion.div layoutId="active-indicator"
              className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
              transition={{ type: "spring", stiffness: 380, damping: 30 }} />
          )}
          <Wallet className="w-4 h-4 text-current" />
          <span className="flex-1 text-left">Finance</span>
          {expandedFinance ? <ChevronDown className={cn("w-3 h-3", colors.text.muted)} /> : <ChevronRight className={cn("w-3 h-3", colors.text.muted)} />}
        </button>
        <AnimatePresence>
          {expandedFinance && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={cn("overflow-hidden pl-7 flex flex-col gap-0.5 border-l ml-6 mt-1", "border-zinc-100 dark:border-zinc-850")}>
              {[
                { href: "/finance", label: "Dashboard Keuangan" },
                { href: "/pemasukan", label: "Pemasukan" },
                { href: "/pengeluaran", label: "Pengeluaran" },
                { href: "/cash-fisik", label: "Cash Fisik" },
                { href: "/saldo-digital", label: "Saldo Digital" },
                { href: "/tabungan", label: "Tabungan" },
                { href: "/hutang-piutang", label: "Hutang Piutang" },
                { href: "/investasi", label: "Investasi" },
              ].map(item => (
                <Link key={item.href} href={item.href}
                  className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg,
                    pathname === item.href || pathname?.startsWith(item.href + "/")
                      ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                  )}>{item.label}</Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Social */}
      <div className="flex flex-col">
        <button onClick={() => setExpandedSocial(!expandedSocial)}
          className={cn("group relative flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all w-full", radius.xl,
            isSocialActive ? "text-violet-600 dark:text-violet-400 bg-violet-50/55 dark:bg-violet-955/10"
              : "text-zinc-650 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
          )}>
          {isSocialActive && (
            <motion.div layoutId="active-indicator"
              className="absolute left-0 w-1 h-6 rounded-r bg-violet-600 dark:bg-violet-500"
              transition={{ type: "spring", stiffness: 380, damping: 30 }} />
          )}
          <HeartHandshake className="w-4 h-4 text-current" />
          <span className="flex-1 text-left">Social</span>
          {expandedSocial ? <ChevronDown className={cn("w-3 h-3", colors.text.muted)} /> : <ChevronRight className={cn("w-3 h-3", colors.text.muted)} />}
        </button>
        <AnimatePresence>
          {expandedSocial && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={cn("overflow-hidden pl-7 flex flex-col gap-0.5 border-l ml-6 mt-1", "border-zinc-100 dark:border-zinc-850")}>
              {[
                { href: "/kondangan", label: "Amplop Kondangan" },
                { href: "/kenangan", label: "Kenangan Sosial" },
                { href: "/harga-pertemanan", label: "Harga Pertemanan" },
              ].map(item => (
                <Link key={item.href} href={item.href}
                  className={cn("px-3 py-1.5 text-[11px] font-semibold transition-all", radius.lg,
                    pathname === item.href ? "text-violet-600 dark:text-violet-400 bg-zinc-50 dark:bg-zinc-900"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-405"
                  )}>{item.label}</Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <NavLink href="/travel" icon={Plane} label="Travel Budget" active={pathname === "/travel"} />

      <span className="text-[9px] font-black uppercase text-zinc-405 dark:text-zinc-550 px-4 py-1.5 tracking-wider mt-4 mb-1 block">NEXAI OS Engine</span>

      <NavLink href="/teams" icon={Users} label="Teams Workspace" active={pathname?.startsWith("/teams")} />
      <NavLink href="/activity" icon={History} label="Activity Feed" active={pathname === "/activity"} />
      <NavLink href="/campaigns" icon={Sparkles} label="Campaigns" active={pathname === "/campaigns"} />
      <NavLink href="/testimoni" icon={MessageSquareQuote} label="Testimoni" active={pathname === "/testimoni"} />
      <NavLink href="/trust" icon={ShieldCheck} label="Trust Center" active={pathname === "/trust"} />
      <NavLink href="/pengaturan" icon={Settings} label="Settings" active={pathname === "/pengaturan"} />
    </>
  )
}
