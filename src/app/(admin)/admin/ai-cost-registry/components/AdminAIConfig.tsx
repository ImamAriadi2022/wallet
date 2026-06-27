"use client"
import { Cpu } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

export default function AdminAIConfig() {
  return (
    <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
        <Cpu className={cn("w-4 h-4", colors.primary.text)} />
        AI Cost Center & Metrics
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Accumulated Monthly Requests</span>
          <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>14,204 reqs</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Mock API token usage tracking</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Estimated Cost Center</span>
          <h4 className={cn("text-lg font-black mt-1", colors.success.text)}>$42.82</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Calculated at model pricing rate</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Most Used Engine</span>
          <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>Task Breakdown</h4>
          <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Accounted for 42% of usage</p>
        </div>
        <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Provider Distribution</span>
          <div className="flex gap-2 items-center mt-2.5">
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.info.text, radius.badge)}>Gemini: 65%</span>
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.warning.text, radius.badge)}>Claude: 25%</span>
            <span className={cn("text-[9px] font-black px-1.5 py-0.5", "bg-zinc-800", colors.text.muted, radius.badge)}>OpenAI: 10%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
