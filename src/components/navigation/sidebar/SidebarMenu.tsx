"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard, ListTodo, FolderKanban, Gift, Wallet,
  Plane, Settings, ChevronDown, ChevronRight, Users,
  History, CreditCard, ShieldCheck, Server, Activity,
  MessageSquareText, MessageSquareQuote, Sparkles, User
} from "lucide-react"
import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { FEATURE_VISIBILITY } from "@/shared/constants/featureVisibility"

interface Props {
  isAdmin: boolean
}

function NavLink({ href, icon: Icon, label, active }: {
  href: string; icon: any; label: string; active: boolean; activeColor?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors min-h-[36px] focus-visible:outline-offset-[-1px]",
        active
          ? "text-[var(--accent)] bg-[var(--accent-subtle)]"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
      )}
    >
      <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </Link>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium text-[var(--text-tertiary)] px-3 pt-4 pb-1.5 block">
      {children}
    </span>
  )
}

export default function SidebarMenu({ isAdmin }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeAdminTab = searchParams ? (searchParams.get("tab") || "dashboard") : "dashboard"

  const [expandedFinance, setExpandedFinance] = useState(true)

  const isFinanceActive =
    pathname === "/finance" || pathname === "/pemasukan" || pathname === "/pengeluaran" ||
    pathname === "/cash-fisik" || pathname === "/saldo-digital" || pathname === "/tabungan" ||
    pathname === "/hutang-piutang" || pathname === "/kondangan" ||
    pathname?.startsWith("/investasi") || pathname === "/laporan" || pathname === "/statistik"

  if (isAdmin) {
    return (
      <>
        <SectionLabel>System Control</SectionLabel>
        {[
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { id: "users", label: "Users Directory", icon: Users },
          { id: "subscriptions", label: "Subscriptions", icon: Gift },
          { id: "billing", label: "Billing Logs", icon: CreditCard },
          { id: "payment-gateway", label: "Payment Gateway", icon: Wallet },
          { id: "feature-flags", label: "Feature Flags", icon: Settings },
          { id: "system-health", label: "System Health", icon: Server },
          { id: "analytics", label: "System Analytics", icon: Activity },
        ].map(tab => (
          <NavLink
            key={tab.id}
            href={`/admin?tab=${tab.id}`}
            icon={tab.icon}
            label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id}
          />
        ))}

        <SectionLabel>Feedback Center</SectionLabel>
        {[
          { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
          { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
        ].map(tab => (
          <NavLink
            key={tab.id}
            href={`/admin?tab=${tab.id}`}
            icon={tab.icon}
            label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id}
          />
        ))}

        <SectionLabel>Profile &amp; Security</SectionLabel>
        {[{ id: "profile", label: "Admin Profile", icon: User }].map(tab => (
          <NavLink
            key={tab.id}
            href={`/admin?tab=${tab.id}`}
            icon={tab.icon}
            label={tab.label}
            active={pathname === "/admin" && activeAdminTab === tab.id}
          />
        ))}
      </>
    )
  }

  return (
    <>
      <SectionLabel>Workspace</SectionLabel>

      <NavLink href="/workspace" icon={LayoutDashboard} label="Command Center"
        active={pathname === "/workspace" || pathname === "/"} />
      {FEATURE_VISIBILITY.tasks && (
        <NavLink href="/tasks" icon={ListTodo} label="Tasks" active={pathname === "/tasks"} />
      )}
      {FEATURE_VISIBILITY.projects && (
        <NavLink href="/projects" icon={FolderKanban} label="Projects" active={pathname === "/projects"} />
      )}
      {FEATURE_VISIBILITY.wishlist && (
        <NavLink href="/wishlist" icon={Gift} label="Wishlist" active={pathname === "/wishlist"} />
      )}

      <SectionLabel>Keuangan</SectionLabel>

      <div className="flex flex-col">
        <button
          onClick={() => setExpandedFinance(!expandedFinance)}
          className={cn(
            "group relative flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors w-full min-h-[36px] cursor-pointer",
            isFinanceActive
              ? "text-[var(--accent)] bg-[var(--accent-subtle)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
          )}
        >
          <Wallet className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
          <span className="flex-1 text-left truncate">Finance</span>
          {expandedFinance
            ? <ChevronDown className="w-3.5 h-3.5 text-[var(--text-tertiary)]" strokeWidth={1.75} />
            : <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" strokeWidth={1.75} />}
        </button>
        <AnimatePresence initial={false}>
          {expandedFinance && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden pl-3 pr-1 py-0.5 flex flex-col gap-0.5 border-l border-[var(--border)] ml-[21px] mt-1"
            >
              {[
                { href: "/finance", label: "Ringkasan" },
                { href: "/pemasukan", label: "Pemasukan" },
                { href: "/pengeluaran", label: "Pengeluaran" },
                { href: "/cash-fisik", label: "Cash Fisik" },
                { href: "/saldo-digital", label: "Saldo Digital" },
                { href: "/tabungan", label: "Tabungan" },
                { href: "/hutang-piutang", label: "Hutang Piutang" },
                ...(FEATURE_VISIBILITY.kondangan ? [{ href: "/kondangan", label: "Amplop Kondangan" }] : []),
                ...(FEATURE_VISIBILITY.investasi ? [{ href: "/investasi", label: "Investasi" }] : []),
                ...(FEATURE_VISIBILITY.laporan ? [{ href: "/laporan", label: "Laporan" }] : []),
                ...(FEATURE_VISIBILITY.statistik ? [{ href: "/statistik", label: "Statistik" }] : []),
              ].map(item => {
                const subActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-2.5 py-1.5 text-[13px] rounded-[7px] transition-colors focus-visible:outline-offset-[-1px]",
                      subActive
                        ? "font-medium text-[var(--accent)] bg-[var(--accent-subtle)]"
                        : "font-normal text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {FEATURE_VISIBILITY.travel && (
        <NavLink href="/travel" icon={Plane} label="Travel Budget" active={pathname === "/travel"} />
      )}

      <SectionLabel>Sistem</SectionLabel>

      {FEATURE_VISIBILITY.teams && (
        <NavLink href="/teams" icon={Users} label="Teams Workspace" active={pathname?.startsWith("/teams")} />
      )}
      {FEATURE_VISIBILITY.activity && (
        <NavLink href="/activity" icon={History} label="Activity Feed" active={pathname === "/activity"} />
      )}
      {FEATURE_VISIBILITY.campaigns && (
        <NavLink href="/campaigns" icon={Sparkles} label="Campaigns" active={pathname === "/campaigns"} />
      )}
      {FEATURE_VISIBILITY.testimonials && (
        <NavLink href="/testimoni" icon={MessageSquareQuote} label="Testimoni" active={pathname === "/testimoni"} />
      )}
      {FEATURE_VISIBILITY.trust && (
        <NavLink href="/trust" icon={ShieldCheck} label="Trust Center" active={pathname === "/trust"} />
      )}
      <NavLink href="/pengaturan" icon={Settings} label="Settings" active={pathname === "/pengaturan"} />
    </>
  )
}
