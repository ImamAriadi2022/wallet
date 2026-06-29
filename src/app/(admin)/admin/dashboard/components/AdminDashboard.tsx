"use client"
import React, { useEffect, useState } from "react"
import { Users, Cpu, Coins, Activity } from "lucide-react"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"
import { apiClient } from "@/lib/api-client"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminStatsCard from "../../components/AdminStatsCard"
import AdminHeader from "../../components/AdminHeader"

interface AdminDashboardProps {
  adminUsers: { length: number; filter: (fn: (u: { plan: string }) => boolean) => any[] }
  adminActivityLogs: { id: string; action: string; details: string; timestamp: string }[]
  aiUsage: { used: number }
  productConfig: { maintenanceMode: boolean; billingEnabled: boolean; aiEnabled: boolean; registrationEnabled: boolean }
  totalSubscribers: number
  freeUsers: number
  proUsers: number
  lifetimeUsers: number
  enterpriseUsers: number
  mrr: number
  arr: number
  systemLogs: string[]
  router: AppRouterInstance
}

type DashboardSnapshot = {
  totalUsers: number
  activeUsers: number
  newUsersToday: number
  totalTeams: number
  totalProjects: number
  totalGoals: number
  totalTrips: number
  totalWishlist: number
  totalFeedback: number
  totalTestimonials: number
  totalAiRequests: number
  totalActiveSubscriptions: number
  revenueSummary: { totalInvoiced: number }
  subscriptionSummary?: {
    totalUsers: number
    freeUsers: number
    proUsers: number
    lifetimeUsers: number
    activeSubscriptions: number
    expiredSubscriptions: number
    upgradeRate: number
    conversionRate: number
    subscriptionRetention: number
    revenue: number
    mrr: number
    arr: number
    totalInvoices: number
  }
  systemHealth: { databaseStatus: string }
}

type SystemHealthSnapshot = {
  databaseStatus: string
  totalPlans: number
  nodeVersion: string
  environment: string
  platform: string
}

export default function AdminDashboard({
  adminUsers, adminActivityLogs, aiUsage, productConfig,
  totalSubscribers, freeUsers, proUsers, lifetimeUsers, enterpriseUsers,
  mrr, arr, systemLogs, router,
}: AdminDashboardProps) {
  const { aiAnalytics } = useApp()
  const [dashboard, setDashboard] = useState<DashboardSnapshot | null>(null)
  const [systemHealth, setSystemHealth] = useState<SystemHealthSnapshot | null>(null)

  useEffect(() => {
    let alive = true
    const loadDashboard = async () => {
      const res = await apiClient.get<DashboardSnapshot>("/api/admin/dashboard")
      if (alive && res.success && res.data) {
        setDashboard(res.data)
      }
    }

    void loadDashboard()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    const loadSystemHealth = async () => {
      const res = await apiClient.get<SystemHealthSnapshot>("/api/admin/system-health")
      if (alive && res.success && res.data) {
        setSystemHealth(res.data)
      }
    }

    void loadSystemHealth()
    return () => {
      alive = false
    }
  }, [])

  const dashboardUsers = dashboard?.totalUsers ?? adminUsers.length
  const subscriptionSummary = dashboard?.subscriptionSummary
  const dashboardFreeUsers = subscriptionSummary?.freeUsers ?? freeUsers
  const dashboardProUsers = subscriptionSummary?.proUsers ?? proUsers
  const dashboardLifetimeUsers = subscriptionSummary?.lifetimeUsers ?? lifetimeUsers
  const dashboardEnterpriseUsers = dashboard?.totalActiveSubscriptions ?? enterpriseUsers
  const dashboardMrr = subscriptionSummary?.mrr ?? mrr
  const dashboardArr = subscriptionSummary?.arr ?? arr
  const dashboardTotalSubscribers = dashboard?.totalActiveSubscriptions ?? totalSubscribers
  const dashboardAiToday = aiAnalytics?.todayRequests ?? aiUsage.used
  const liveSystemLogs = adminActivityLogs.length > 0
    ? adminActivityLogs.slice(0, 5).map((log) => `[${log.timestamp}] ${log.action} - ${log.details}`)
    : [
        dashboard?.systemHealth.databaseStatus ? `INFO [DB] Database status: ${dashboard.systemHealth.databaseStatus}` : "INFO [DB] Dashboard data loaded",
      ]

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Product Operations Dashboard"
        description="Metrik performa operasional, billing, dan rollout fitur platform NEXAI OS."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AdminStatsCard
          icon={<Users className={cn("w-5 h-5", colors.success.text)} />}
          badge="Aktif"
          badgeColor={cn(colors.success.text, colors.success.bg)}
          label="Total User Terdaftar"
          value={`${dashboardUsers} Users`}
          subtext={`${dashboardTotalSubscribers} paid subscribers (${dashboardUsers > 0 ? Math.round((dashboardTotalSubscribers / dashboardUsers) * 100) : 0}% conversion)`}
        />
        <AdminStatsCard
          icon={<Cpu className={cn("w-5 h-5", colors.primary.text)} />}
          badge="Hari Ini"
          badgeColor={cn(colors.primary.text, colors.primary.bg)}
          label="Permintaan AI Hari Ini"
          value={`${dashboardAiToday} Requests`}
          subtext={`Total request tersimpan: ${(dashboard?.totalAiRequests ?? aiUsage.used).toLocaleString("id-ID")}`}
        />
        <AdminStatsCard
          icon={<Coins className={cn("w-5 h-5", colors.warning.text)} />}
          badge="Simulasi"
          badgeColor={cn(colors.warning.text, colors.warning.bg)}
          label="Monthly Recurring Revenue"
          value={`Rp ${(dashboardMrr).toLocaleString("id-ID")}`}
          subtext={`ARR Projected: Rp ${(dashboardArr).toLocaleString("id-ID")}`}
        />
        <AdminStatsCard
          icon={<Activity className="w-5 h-5 text-pink-400" />}
          badge={systemHealth?.databaseStatus === "connected" ? "Live" : "Down"}
          badgeColor="text-pink-400 bg-pink-500/10"
          label="Database Health"
          value={systemHealth?.databaseStatus === "connected" ? "Connected" : "Disconnected"}
          subtext={systemHealth ? `${systemHealth.totalPlans} plans detected on ${systemHealth.platform}` : "Waiting for live health snapshot"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-6", shadows.sm, "flex flex-col justify-between")}>
          <div>
            <h3 className={cn(typography.body.small, "font-black", colors.text.inverse, "uppercase tracking-wider mb-4")}>Subscription Distribution</h3>
            <div className="space-y-3 font-bold text-xs">
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span className={colors.text.muted}>Active Subscriptions</span>
                <span className={cn("font-extrabold", colors.success.text)}>{dashboard?.totalActiveSubscriptions ?? dashboardEnterpriseUsers}</span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span className={colors.text.muted}>Free Users</span>
                <span className={cn("font-extrabold", colors.primary.text)}>{dashboardFreeUsers}</span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span className={colors.text.muted}>Pro Users</span>
                <span className={cn("font-extrabold", colors.info.text)}>{dashboardProUsers}</span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span className={colors.text.muted}>Lifetime Users</span>
                <span className={cn("font-extrabold", colors.text.secondary)}>{dashboardLifetimeUsers}</span>
              </div>
            </div>
          </div>
          <div className={cn("mt-4 pt-4 border-t", colors.border.light, "text-center")}>
            <span className={cn("text-[9px]", colors.text.secondary, "uppercase tracking-wider font-extrabold")}>Live snapshot from database</span>
          </div>
        </div>

        <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-6", shadows.sm, "flex flex-col justify-between")}>
          <div>
            <h3 className={cn(typography.body.small, "font-black", colors.text.inverse, "uppercase tracking-wider mb-4")}>System Core Status</h3>
            <div className="space-y-3 text-xs font-bold">
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span>Maintenance Mode</span>
                <span className={cn(productConfig.maintenanceMode ? colors.warning.text : colors.success.text)}>
                  {productConfig.maintenanceMode ? "ACTIVE (RESTRICTED)" : "OFF (OPERATIONAL)"}
                </span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span>Billing System</span>
                <span className={cn(productConfig.billingEnabled ? colors.success.text : colors.danger.text)}>
                  {productConfig.billingEnabled ? "ENABLED" : "DISABLED"}
                </span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span>AI Engine Core</span>
                <span className={cn(productConfig.aiEnabled ? colors.success.text : colors.danger.text)}>
                  {productConfig.aiEnabled ? "ACTIVE" : "SHUTDOWN"}
                </span>
              </div>
              <div className={cn("flex justify-between items-center p-2.5 bg-zinc-955 border", colors.border.light, radius.xl)}>
                <span>Registration Gate</span>
                <span className={cn(productConfig.registrationEnabled ? colors.success.text : colors.danger.text)}>
                  {productConfig.registrationEnabled ? "OPEN" : "CLOSED"}
                </span>
              </div>
            </div>
          </div>
          <div className={cn("mt-4 pt-4 border-t", colors.border.light, "text-center")}>
            <button
              onClick={() => router.push("/admin?tab=product-settings")}
              className={cn("text-[9px]", colors.success.text, "hover:text-emerald-300 uppercase tracking-wider font-extrabold outline-none")}
            >
              Ubah Konfigurasi &rarr;
            </button>
          </div>
        </div>

        <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-6", shadows.sm, "flex flex-col justify-between")}>
          <div>
            <h3 className={cn(typography.body.small, "font-black", colors.text.inverse, "uppercase tracking-wider mb-4")}>Core Infrastructure Logs</h3>
            <div className={cn("bg-zinc-955 p-3", radius["2xl"], "font-mono text-[9px]", colors.text.muted, "space-y-1.5 max-h-40 overflow-y-auto")}>
              {liveSystemLogs.map((log, idx) => (
                <div key={idx} className={cn(log.includes("WARN") ? colors.warning.text : colors.success.text)}>
                  {log}
                </div>
              ))}
            </div>
          </div>
          <div className={cn("mt-4 pt-4 border-t", colors.border.light, "text-center")}>
            <span className={cn("text-[9px]", colors.text.secondary, "uppercase tracking-wider font-extrabold animate-pulse")}>Node latency: Stable</span>
          </div>
        </div>
      </div>

      <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-6", shadows.sm, "space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black", colors.text.inverse, "uppercase tracking-wider")}>Aktivitas Sistem & Admin Terbaru</h3>
        <div className={cn("divide-y", colors.border.light)}>
          {(adminActivityLogs.length > 0 ? adminActivityLogs.slice(0, 3) : [{ id: "fallback", action: "No Data", details: "Audit log belum tersedia.", timestamp: "-" }]).map((log) => (
            <div key={log.id} className="py-3 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className={cn("font-black", colors.text.inverse)}>{log.action}</span>
                <p className={cn(colors.text.secondary, "font-semibold")}>{log.details}</p>
              </div>
              <span className="text-[10px] text-zinc-650 font-bold">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
