"use client"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import {
  LayoutDashboard, Users, Coins, Share2, Settings, Key, Terminal,
  MessageSquareText, MessageSquareQuote, TrendingUp, Globe, User, LogOut,
} from "lucide-react"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"
import { cn } from "@/design-system/shared/utilities/cn"

interface AdminSidebarProps {
  currentTab: string
  router: AppRouterInstance
}

function SidebarButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: typeof LayoutDashboard
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 px-3 py-2 w-full rounded-[8px] text-[13px] font-medium transition-colors text-left outline-none min-h-[36px] cursor-pointer",
        active
          ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
          : "text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
      )}
    >
      <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </button>
  )
}

export default function AdminSidebar({ currentTab, router }: AdminSidebarProps) {
  const { logout } = useApp()
  const navRouter = useRouter()

  const handleLogout = () => {
    logout()
    navRouter.push("/landing")
  }

  return (
    <aside className="w-full md:w-64 md:fixed md:inset-y-0 md:left-0 md:h-screen md:overflow-y-auto p-4 flex flex-col justify-between shrink-0 border-r bg-[var(--surface)] border-[var(--border)]">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5 px-2 py-2 mb-4">
          <div className="w-8 h-8 flex items-center justify-center overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--surface-secondary)]">
            <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-semibold text-[14px] tracking-tight text-[var(--text-primary)] leading-none">NexAI Admin</h1>
            <span className="text-[11px] font-medium text-[var(--text-tertiary)] mt-1 block">Console</span>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[var(--text-tertiary)] px-3 pt-2 pb-1 block">Operasional</span>
          {[
            { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard },
            { id: "users", label: "Subscription Directory", icon: Users },
            { id: "monetization", label: "Monetization Center", icon: Coins },
            { id: "moderation", label: "Public Share Moderation", icon: Share2 },
            { id: "product-settings", label: "Product Configuration", icon: Settings },
            { id: "api-management", label: "API Management", icon: Key },
            { id: "audit-logs", label: "Admin Audit Logs", icon: Terminal },
          ].map((tab) => (
            <SidebarButton
              key={tab.id}
              active={currentTab === tab.id}
              onClick={() => router.push(`/admin?tab=${tab.id}`)}
              icon={tab.icon}
              label={tab.label}
            />
          ))}
        </nav>

        <nav className="flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[var(--text-tertiary)] px-3 pt-4 pb-1 block">Feedback Center</span>
          {[
            { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
            { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
          ].map((tab) => (
            <SidebarButton
              key={tab.id}
              active={currentTab === tab.id}
              onClick={() => router.push(`/admin?tab=${tab.id}`)}
              icon={tab.icon}
              label={tab.label}
            />
          ))}
        </nav>

        <nav className="flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[var(--text-tertiary)] px-3 pt-4 pb-1 block">Campaigns &amp; Marketing</span>
          {[
            { id: "campaigns", label: "Campaign Manager", icon: TrendingUp },
            { id: "cms", label: "Landing Page CMS", icon: Globe },
          ].map((tab) => (
            <SidebarButton
              key={tab.id}
              active={currentTab === tab.id}
              onClick={() => router.push(`/admin?tab=${tab.id}`)}
              icon={tab.icon}
              label={tab.label}
            />
          ))}
        </nav>

        <nav className="flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[var(--text-tertiary)] px-3 pt-4 pb-1 block">Profile &amp; Security</span>
          <SidebarButton
            active={currentTab === "profile"}
            onClick={() => router.push(`/admin?tab=profile`)}
            icon={User}
            label="Admin Profile"
          />
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t border-[var(--border)]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 w-full rounded-[8px] text-[13px] font-medium transition-colors text-left outline-none min-h-[36px] text-[var(--danger)] hover:bg-[var(--danger)]/10 cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}
