"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import {
  BarChart3, TrendingUp, Target, MessageSquareQuote, Vote, Sparkles, Eye, Clock,
} from "lucide-react"
import type { Campaign, CampaignType, CampaignAnalytics } from "@/types"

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

interface CampaignAnalyticsTabProps {
  campaignAnalytics: CampaignAnalytics[]
  campaigns: Campaign[]
}

export default function CampaignAnalyticsTab({ campaignAnalytics, campaigns }: CampaignAnalyticsTabProps) {
  const totalViews = campaignAnalytics.reduce((s, a) => s + a.views, 0)
  const totalStarted = campaignAnalytics.reduce((s, a) => s + a.started, 0)
  const totalCompleted = campaignAnalytics.reduce((s, a) => s + a.completed, 0)
  const totalReminderSent = campaignAnalytics.reduce((s, a) => s + a.reminderSent, 0)
  const totalReminderViewed = campaignAnalytics.reduce((s, a) => s + a.reminderViewed, 0)
  const totalReminderClicked = campaignAnalytics.reduce((s, a) => s + a.reminderClicked, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <Eye className="w-5 h-5 text-sky-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Total Views</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalViews}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <Target className="w-5 h-5 text-emerald-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Total Started</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalStarted}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <TrendingUp className="w-5 h-5 text-violet-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Total Completed</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalCompleted}</h3></div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <Clock className="w-5 h-5 text-amber-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Reminder Sent</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalReminderSent}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <Eye className="w-5 h-5 text-sky-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Reminder Viewed</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalReminderViewed}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5")}>
          <Target className="w-5 h-5 text-emerald-400" />
          <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Reminder Clicked</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{totalReminderClicked}</h3></div>
        </div>
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Per-Campaign Analytics</h3>
        <div className="space-y-4">
          {campaignAnalytics.map((a) => {
            const campaign = campaigns.find(c => c.id === a.campaignId)
            if (!campaign) return null
            const Icon = campaignTypeIcons[campaign.type]
            const compRate = a.views > 0 ? Math.round((a.completed / a.views) * 100) : 0
            return (
              <div key={a.campaignId} className={cn("p-4 bg-zinc-950", colors.border.DEFAULT, radius.xl, "space-y-3")}>
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-zinc-400" />
                  <span className={cn(typography.body.small, "font-bold", colors.text.inverse)}>{campaign.title}</span>
                  <span className={cn("text-[9px]", colors.text.secondary)}>{compRate}% completion</span>
                </div>
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div><span className={cn("text-[9px]", colors.text.secondary, "block")}>Viewed</span><span className={cn(typography.body.medium, "font-black", colors.text.inverse)}>{a.views}</span></div>
                  <div><span className={cn("text-[9px]", colors.text.secondary, "block")}>Started</span><span className={cn(typography.body.medium, "font-black", colors.text.inverse)}>{a.started}</span></div>
                  <div><span className={cn("text-[9px]", colors.text.secondary, "block")}>Completed</span><span className={cn(typography.body.medium, "font-black", colors.text.inverse)}>{a.completed}</span></div>
                  <div><span className={cn("text-[9px]", colors.text.secondary, "block")}>Dismissed</span><span className={cn(typography.body.medium, "font-black", colors.text.inverse)}>{a.dismissed}</span></div>
                </div>
                <div className={cn("w-full h-2 bg-zinc-800", radius.full, "overflow-hidden")}>
                  <div className={cn("h-full bg-sky-500", radius.full, "transition-all")} style={{ width: `${compRate}%` }} />
                </div>
                <div className={cn("flex justify-between text-[9px]", colors.text.secondary)}>
                  <span>Remind Later: {a.remindLater}</span>
                  <span>Dismiss: {a.dismissed}</span>
                </div>
                <div className={cn("pt-2 border-t grid grid-cols-3 gap-2 text-center", colors.border.DEFAULT)}>
                  <div><span className={cn("text-[8px]", colors.text.secondary, "block")}>Reminder Sent</span><span className={cn(typography.body.small, "font-black text-amber-400")}>{a.reminderSent}</span></div>
                  <div><span className={cn("text-[8px]", colors.text.secondary, "block")}>Viewed</span><span className={cn(typography.body.small, "font-black text-sky-400")}>{a.reminderViewed}</span></div>
                  <div><span className={cn("text-[8px]", colors.text.secondary, "block")}>Clicked</span><span className={cn(typography.body.small, "font-black text-emerald-400")}>{a.reminderClicked}</span></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
