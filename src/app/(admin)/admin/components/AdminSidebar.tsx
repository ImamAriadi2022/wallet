"use client"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import {
  LayoutDashboard, Users, Cpu, Coins, Share2, Settings, Key, Terminal,
  MessageSquareText, MessageSquareQuote, TrendingUp, Globe, User, LogOut,
} from "lucide-react"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface AdminSidebarProps {
  currentTab: string
  router: AppRouterInstance
}

export default function AdminSidebar({ currentTab, router }: AdminSidebarProps) {
  const { logout } = useApp()
  const navRouter = useRouter()

  const handleLogout = () => {
    logout()
    navRouter.push("/landing")
  }
  return (
    <aside className={cn(
      "w-full md:w-64 p-6 flex flex-col justify-between shrink-0 border-r",
      "md:fixed md:inset-y-0 md:left-0 md:z-40 md:h-screen md:overflow-y-auto md:overscroll-contain",
      colors.background.sidebar,
      colors.border.DEFAULT
    )}>
      <div className="space-y-8 md:pb-6">
        <div className="flex items-center gap-2.5">
          <div className={cn("w-8.5 h-8.5 flex items-center justify-center overflow-hidden", shadows.lg, radius.xl, colors.background.sidebar)}>
            <Image src="/assets/logonexai.webp" alt="Nexai" width={34} height={34} className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className={cn("font-black text-sm tracking-tight uppercase leading-none", colors.text.inverse)}>NEXAI ADMIN</h1>
            <span className={cn("text-[9px] font-black tracking-wider uppercase mt-1 block", colors.success.text)}>Console v3.0</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <span className={cn("text-[9px] font-black uppercase tracking-wider px-3 mb-2 block", colors.text.secondary)}>Operasional</span>
          {[
            { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard },
            { id: "users", label: "Subscription Directory", icon: Users },
            { id: "ai-cost-registry", label: "AI Cost & Registry", icon: Cpu },
            { id: "monetization", label: "Monetization Center", icon: Coins },
            { id: "moderation", label: "Public Share Moderation", icon: Share2 },
            { id: "product-settings", label: "Product Configuration", icon: Settings },
            { id: "api-management", label: "API Integration Managements", icon: Key },
            { id: "audit-logs", label: "Admin Audit Logs", icon: Terminal },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-all text-left outline-none",
                  radius.xl,
                  typography.label.large,
                  active
                    ? cn("border", colors.success.border, `bg-${colors.success.light}`, colors.success.text, shadows.md)
                    : cn(colors.text.muted, colors.surface.hover, colors.text.primary)
                )}
              >
                <Icon className={cn("w-4 h-4", active ? colors.success.text : colors.text.secondary)} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className={cn("text-[9px] font-black uppercase tracking-wider px-3 mb-2 block", colors.text.secondary)}>Feedback Center</span>
          {[
            { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
            { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-all text-left outline-none",
                  radius.xl,
                  typography.label.large,
                  active
                    ? cn("border", colors.warning.border, `bg-${colors.warning.light}`, colors.warning.text, shadows.md)
                    : cn(colors.text.muted, colors.surface.hover, colors.text.primary)
                )}
              >
                <Icon className={cn("w-4 h-4", active ? colors.warning.text : colors.text.secondary)} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className={cn("text-[9px] font-black uppercase tracking-wider px-3 mb-2 block", colors.text.secondary)}>Campaigns</span>
          {[
            { id: "campaigns", label: "Campaign Manager", icon: TrendingUp },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-all text-left outline-none",
                  radius.xl,
                  typography.label.large,
                  active
                    ? cn("border", colors.info.border, `bg-${colors.info.light}`, colors.info.text, shadows.md)
                    : cn(colors.text.muted, colors.surface.hover, colors.text.primary)
                )}
              >
                <Icon className={cn("w-4 h-4", active ? colors.info.text : colors.text.secondary)} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className={cn("text-[9px] font-black uppercase tracking-wider px-3 mb-2 block", colors.text.secondary)}>Marketing</span>
          {[
            { id: "cms", label: "Landing Page CMS", icon: Globe },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-all text-left outline-none",
                  radius.xl,
                  typography.label.large,
                  active
                    ? cn("border", colors.success.border, `bg-${colors.success.light}`, colors.success.text, shadows.md)
                    : cn(colors.text.muted, colors.surface.hover, colors.text.primary)
                )}
              >
                <Icon className={cn("w-4 h-4", active ? colors.success.text : colors.text.secondary)} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className={cn("text-[9px] font-black uppercase tracking-wider px-3 mb-2 block", colors.text.secondary)}>Profile & Security</span>
          {[
            { id: "profile", label: "Admin Profile", icon: User },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-all text-left outline-none",
                  radius.xl,
                  typography.label.large,
                  active
                    ? cn("border", colors.primary.border, `bg-${colors.primary.light}`, colors.primary.text, shadows.md)
                    : cn(colors.text.muted, colors.surface.hover, colors.text.primary)
                )}
              >
                <Icon className={cn("w-4 h-4", active ? colors.primary.text : colors.text.secondary)} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 w-full transition-all text-left outline-none",
              radius.xl, typography.label.large,
              "text-red-400 hover:bg-red-500/10 hover:text-red-300"
            )}
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
