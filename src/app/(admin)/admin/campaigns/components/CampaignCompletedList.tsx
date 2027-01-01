"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { useApp } from "@/context/AppContext"
import {
  BarChart3, MessageSquareQuote, Vote, Sparkles,
  Eye, EyeOff, Trash2, Calendar, Clock, Users,
} from "lucide-react"
import type { Campaign, CampaignType } from "@/types"

const campaignTypeIcons: Record<CampaignType, React.ElementType> = {
  FEEDBACK: BarChart3,
  TESTIMONIAL: MessageSquareQuote,
  ROADMAP_VOTING: Vote,
  FUTURE: Sparkles,
}

const campaignTypeColors: Record<CampaignType, string> = {
  FEEDBACK: "text-blue-400 bg-blue-500/10",
  TESTIMONIAL: "text-amber-400 bg-amber-500/10",
  ROADMAP_VOTING: "text-violet-400 bg-violet-500/10",
  FUTURE: "text-emerald-400 bg-emerald-500/10",
}

interface CampaignCompletedListProps {
  campaigns: Campaign[]
}

export default function CampaignCompletedList({ campaigns }: CampaignCompletedListProps) {
  const { campaignAnalytics, updateCampaign, deleteCampaign } = useApp()

  if (campaigns.length === 0) {
    return (
      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-8 text-center")}>
        <p className={cn(typography.body.small, colors.text.muted, "font-bold")}>Belum ada campaign selesai.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {campaigns.map((c) => {
        const Icon = campaignTypeIcons[c.type]
        const typeColor = campaignTypeColors[c.type]
        const analytics = campaignAnalytics.find(a => a.campaignId === c.id)
        return (
          <div key={c.id} className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-4")}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 flex items-center justify-center", radius.xl, typeColor)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={cn(typography.body.medium, "font-bold", colors.text.inverse)}>{c.title}</h4>
                  <p className={cn("text-[10px]", colors.text.muted, "mt-0.5")}>{c.description}</p>
                </div>
              </div>
              <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase", radius.badge, {
                "bg-emerald-500/10 text-emerald-400": c.status === "ACTIVE",
                "bg-amber-500/10 text-amber-400": c.status === "SCHEDULED",
                "bg-blue-500/10 text-blue-400": c.status === "COMPLETED",
                "bg-[var(--surface-secondary)] text-[var(--text-tertiary)]": !["ACTIVE","SCHEDULED","COMPLETED"].includes(c.status),
              })}>{c.status}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={cn("text-[9px] bg-[var(--surface-secondary)] px-2 py-0.5", radius.badge, colors.text.muted, "uppercase font-bold")}>{c.type}</span>
              <span className={cn("text-[9px] bg-[var(--surface-secondary)] px-2 py-0.5", radius.badge, colors.text.muted)}>{c.audience.replace(/_/g, " ")}</span>
              <span className={cn("text-[9px] bg-[var(--surface-secondary)] px-2 py-0.5", radius.badge, colors.text.muted)}>Priority {c.priority}</span>
            </div>
            <div className={cn("flex items-center gap-4 text-[10px]", colors.text.secondary)}>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {c.startsAt.slice(0, 10)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {c.frequency.replace(/_/g, " ")}</span>
              {analytics && (
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {analytics.views} views</span>
              )}
            </div>
            <div className={cn("flex items-center gap-2 pt-2 border-t", colors.border.DEFAULT)}>
              <button onClick={() => updateCampaign(c.id, { status: "ACTIVE" })} className={cn("flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400", radius.xl, "text-[10px] font-bold")}><Eye className="w-3 h-3" /> Reactivate</button>
              <button onClick={() => updateCampaign(c.id, { status: c.status === "ARCHIVED" ? "COMPLETED" : "ARCHIVED" })} className={cn("flex items-center gap-1 px-3 py-1.5 bg-[var(--surface-secondary)] hover:bg-[var(--separator)]", colors.text.muted, radius.xl, "text-[10px] font-bold")}><EyeOff className="w-3 h-3" /> {c.status === "ARCHIVED" ? "Unarchive" : "Archive"}</button>
              <button onClick={() => deleteCampaign(c.id)} className={cn("flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400", radius.xl, "text-[10px] font-bold")}><Trash2 className="w-3 h-3" /> Delete</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
