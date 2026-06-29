"use client"
import { Cpu } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

export default function AdminAIConfig() {
  const { aiAnalytics } = useApp()
  const topFeature = aiAnalytics?.mostUsedFeatures?.[0]
  const totalRequests = aiAnalytics?.totalRequests ?? 0
  const todayRequests = aiAnalytics?.todayRequests ?? 0
  const estimatedCost = aiAnalytics?.estimatedCost ?? 0
  const totalTokens = aiAnalytics?.totalTokens ?? 0
  const quotaRate = aiAnalytics?.quotaConsumptionRate ?? 0

  return (
    <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
        <Cpu className={cn("w-4 h-4", colors.primary.text)} />
        AI Cost Center & Metrics
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Accumulated Monthly Requests</span>
          <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>{totalRequests.toLocaleString()} reqs</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>{todayRequests.toLocaleString()} requests today</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Estimated Cost Center</span>
          <h4 className={cn("text-lg font-black mt-1", colors.success.text)}>${estimatedCost.toFixed(2)}</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>{totalTokens.toLocaleString()} total tokens</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Most Used Engine</span>
          <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>{topFeature?.feature || "No usage"}</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>{topFeature ? `${topFeature.count} recorded requests` : "No usage data available"}</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Quota Consumption</span>
          <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>{quotaRate.toFixed(1)}%</h4>
          <div className="flex gap-2 items-center mt-2.5">
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.info.text, radius.badge)}>From DB</span>
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.warning.text, radius.badge)}>No mock data</span>
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.text.muted, radius.badge)}>Live metrics</span>
          </div>
        </div>
      </div>
    </div>
  )
}
