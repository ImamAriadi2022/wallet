"use client"
import React, { useEffect, useState } from "react"
import { Users, Coins, Activity } from "lucide-react"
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
  productConfig: { maintenanceMode: boolean; billingEnabled: boolean; registrationEnabled: boolean }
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
  adminUsers, adminActivityLogs, productConfig,
  totalSubscribers, freeUsers, proUsers, lifetimeUsers, enterpriseUsers,
  mrr, arr, systemLogs, router,
}: AdminDashboardProps) {
  const { } = useApp()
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AdminStatsCard
          icon={<Users className={cn("w-5 h-5", colors.success.text)} />}
          badge="Aktif"
          badgeColor={cn(colors.success.text, colors.success.bg)}
          label="Total User Terdaftar"
          value={`${dashboardUsers} Users`}
          subtext={`${dashboardTotalSubscribers} paid subscribers (${dashboardUsers > 0 ? Math.round((dashboardTotalSubscribers / dashboardUsers) * 100) : 0}% conversion)`}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-4">Subscription Distribution</h3>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Active Subscriptions</span>
                <span className="font-semibold text-[var(--success)] tabular-nums">{dashboard?.totalActiveSubscriptions ?? dashboardEnterpriseUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Free Users</span>
                <span className="font-semibold text-[var(--accent)] tabular-nums">{dashboardFreeUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Pro Users</span>
                <span className="font-semibold text-[var(--info)] tabular-nums">{dashboardProUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Lifetime Users</span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">{dashboardLifetimeUsers}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border)] text-center">
            <span className="text-[11px] text-[var(--text-tertiary)] font-medium">Live snapshot from database</span>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-4">System Core Status</h3>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Maintenance Mode</span>
                <span className={cn("font-medium", productConfig.maintenanceMode ? "text-[var(--warning)]" : "text-[var(--success)]")}>
                  {productConfig.maintenanceMode ? "Restricted" : "Operational"}
                </span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Billing System</span>
                <span className={cn("font-medium", productConfig.billingEnabled ? "text-[var(--success)]" : "text-[var(--danger)]")}>
                  {productConfig.billingEnabled ? "Enabled" : "Disabled"}
                </span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
                <span className="text-[var(--text-secondary)]">Registration Gate</span>
                <span className={cn("font-medium", productConfig.registrationEnabled ? "text-[var(--success)]" : "text-[var(--danger)]")}>
                  {productConfig.registrationEnabled ? "Open" : "Closed"}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border)] text-center">
            <button
              onClick={() => router.push("/admin?tab=product-settings")}
              className="text-[12px] text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium cursor-pointer"
            >
              Ubah Konfigurasi &rarr;
            </button>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-4">Core Infrastructure Logs</h3>
            <div className="bg-[var(--surface-secondary)] border border-[var(--border)] p-3 rounded-[10px] font-mono text-[11px] text-[var(--text-secondary)] space-y-1.5 max-h-40 overflow-y-auto">
              {liveSystemLogs.map((log, idx) => (
                <div key={idx} className={cn(log.includes("WARN") ? "text-[var(--warning)]" : "text-[var(--success)]")}>
                  {log}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border)] text-center">
            <span className="text-[11px] text-[var(--text-tertiary)] font-medium">Node latency: Stable</span>
          </div>
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] space-y-3">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Aktivitas Sistem &amp; Admin Terbaru</h3>
        <div className="divide-y divide-[var(--border)]">
          {(adminActivityLogs.length > 0 ? adminActivityLogs.slice(0, 3) : [{ id: "fallback", action: "No Data", details: "Audit log belum tersedia.", timestamp: "-" }]).map((log) => (
            <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-[13px]">
              <div className="space-y-0.5 min-w-0">
                <span className="font-medium text-[var(--text-primary)] block truncate">{log.action}</span>
                <p className="text-[12px] text-[var(--text-secondary)] truncate">{log.details}</p>
              </div>
              <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums shrink-0">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
