"use client"
import { Users, Cpu, Coins, Activity } from "lucide-react"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"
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

export default function AdminDashboard({
  adminUsers, adminActivityLogs, aiUsage, productConfig,
  totalSubscribers, freeUsers, proUsers, lifetimeUsers, enterpriseUsers,
  mrr, arr, systemLogs, router,
}: AdminDashboardProps) {
  return (
    <div className="space-y-8">
      <AdminHeader
        title="Product Operations Dashboard"
        description="Metrik performa operasional, billing, dan rollout fitur platform NEXAI OS."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AdminStatsCard
          icon={<Users className="w-5 h-5 text-emerald-400" />}
          badge="Aktif"
          badgeColor="text-emerald-400 bg-emerald-500/10"
          label="Total User Terdaftar"
          value={`${adminUsers.length} Users`}
          subtext={`${totalSubscribers} paid subscribers (${Math.round(totalSubscribers / adminUsers.length * 100)}% conversion)`}
        />
        <AdminStatsCard
          icon={<Cpu className="w-5 h-5 text-violet-400" />}
          badge="Hari Ini"
          badgeColor="text-violet-400 bg-violet-500/10"
          label="Permintaan AI Hari Ini"
          value={`${aiUsage.used} Requests`}
          subtext="Model: Gemini 1.5 & Claude 3.5 nodes"
        />
        <AdminStatsCard
          icon={<Coins className="w-5 h-5 text-amber-400" />}
          badge="Simulasi"
          badgeColor="text-amber-400 bg-amber-500/10"
          label="Monthly Recurring Revenue"
          value={`Rp ${(mrr).toLocaleString("id-ID")}`}
          subtext={`ARR Projected: Rp ${(arr).toLocaleString("id-ID")}`}
        />
        <AdminStatsCard
          icon={<Activity className="w-5 h-5 text-pink-400" />}
          badge="99.98%"
          badgeColor="text-pink-400 bg-pink-500/10"
          label="Latensi API Gateway"
          value="12 ms"
          subtext="Inference Engine respons average"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Subscription Distribution</h3>
            <div className="space-y-3 font-bold text-xs">
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span className="text-zinc-400">Enterprise Users</span>
                <span className="text-emerald-400 font-extrabold">{enterpriseUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span className="text-zinc-400">Lifetime Users</span>
                <span className="text-violet-400 font-extrabold">{lifetimeUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span className="text-zinc-400">Pro Plan Users</span>
                <span className="text-blue-400 font-extrabold">{proUsers}</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span className="text-zinc-400">Free Tier Users</span>
                <span className="text-zinc-500 font-extrabold">{freeUsers}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
            <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-extrabold">Data dari database</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">System Core Status</h3>
            <div className="space-y-3 text-xs font-bold">
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span>Maintenance Mode</span>
                <span className={productConfig.maintenanceMode ? "text-amber-500" : "text-emerald-500"}>
                  {productConfig.maintenanceMode ? "ACTIVE (RESTRICTED)" : "OFF (OPERATIONAL)"}
                </span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span>Billing System</span>
                <span className={productConfig.billingEnabled ? "text-emerald-500" : "text-red-500"}>
                  {productConfig.billingEnabled ? "ENABLED" : "DISABLED"}
                </span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span>AI Engine Core</span>
                <span className={productConfig.aiEnabled ? "text-emerald-500" : "text-red-500"}>
                  {productConfig.aiEnabled ? "ACTIVE" : "SHUTDOWN"}
                </span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                <span>Registration Gate</span>
                <span className={productConfig.registrationEnabled ? "text-emerald-500" : "text-red-500"}>
                  {productConfig.registrationEnabled ? "OPEN" : "CLOSED"}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
            <button
              onClick={() => router.push("/admin?tab=product-settings")}
              className="text-[9px] text-emerald-400 hover:text-emerald-300 uppercase tracking-wider font-extrabold outline-none"
            >
              Ubah Konfigurasi &rarr;
            </button>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Core Infrastructure Logs</h3>
            <div className="bg-zinc-955 p-3 rounded-2xl font-mono text-[9px] text-zinc-400 space-y-1.5 max-h-40 overflow-y-auto">
              {systemLogs.map((log, idx) => (
                <div key={idx} className={log.includes("WARN") ? "text-amber-500" : "text-emerald-500"}>
                  {log}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
            <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-extrabold animate-pulse">Node latency: Stable</span>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Aktivitas Sistem & Admin Terbaru</h3>
        <div className="divide-y divide-zinc-800">
          {adminActivityLogs.slice(0, 3).map((log) => (
            <div key={log.id} className="py-3 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="font-black text-white">{log.action}</span>
                <p className="text-zinc-500 font-semibold">{log.details}</p>
              </div>
              <span className="text-[10px] text-zinc-650 font-bold">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
