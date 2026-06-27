"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { MessageSquareText, Activity, Star, Target } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
export default function FeedbackOverview() {
  const { surveyCampaigns, surveySubmissions } = useApp()

  const activeCampaigns = surveyCampaigns.filter(c => c.status === "ACTIVE")
  const totalResponses = surveySubmissions.length
  const avgSatisfaction = (() => {
    const ratings = surveySubmissions.flatMap(s =>
      s.answers.filter(a => a.type === "rating").map(a => Number(a.answer))
    ).filter(n => !isNaN(n))
    return ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A"
  })()

  return (
    <div className={cn("space-y-6")}>
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4")}>
        <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-5 space-y-3")}>
          <MessageSquareText className={cn("w-5 h-5 text-amber-400")} />
          <div>
            <span className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Total Responses</span>
            <h3 className={cn("text-2xl font-black mt-1", colors.text.inverse)}>{totalResponses}</h3>
          </div>
        </div>
        <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-5 space-y-3")}>
          <Activity className={cn("w-5 h-5 text-emerald-400")} />
          <div>
            <span className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Active Surveys</span>
            <h3 className={cn("text-2xl font-black mt-1", colors.text.inverse)}>{activeCampaigns.length}</h3>
          </div>
        </div>
        <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-5 space-y-3")}>
          <Star className={cn("w-5 h-5 text-yellow-400")} />
          <div>
            <span className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Avg Satisfaction</span>
            <h3 className={cn("text-2xl font-black mt-1", colors.text.inverse)}>{avgSatisfaction} <span className={cn(typography.body.small, colors.text.secondary)}>/5</span></h3>
          </div>
        </div>
        <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-5 space-y-3")}>
          <Target className={cn("w-5 h-5 text-violet-400")} />
          <div>
            <span className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Total Surveys</span>
            <h3 className={cn("text-2xl font-black mt-1", colors.text.inverse)}>{surveyCampaigns.length}</h3>
          </div>
        </div>
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider", colors.text.inverse)}>Active Surveys</h3>
        {activeCampaigns.length === 0 ? (
          <p className={cn(typography.body.small, colors.text.muted)}>Tidak ada survey aktif saat ini.</p>
        ) : (
          activeCampaigns.map(c => (
            <div key={c.id} className={cn("flex items-center justify-between p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
              <div>
                <span className={cn(typography.body.small, "font-bold", colors.text.inverse)}>{c.title}</span>
                <p className={cn(typography.label.small, colors.text.secondary, "mt-0.5")}>{c.questions.length} questions &bull; {surveySubmissions.filter(s => s.campaignId === c.id).length} responses</p>
              </div>
              <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase", radius.badge, {
                "bg-emerald-500/10 text-emerald-400": c.status === "ACTIVE",
                "bg-zinc-800 text-zinc-500": c.status !== "ACTIVE",
              })}>
                {c.status}
              </span>
            </div>
          ))
        )}
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider", colors.text.inverse)}>Recent Submissions</h3>
        {surveySubmissions.slice(0, 5).map(s => (
          <div key={s.id} className={cn("flex items-center justify-between p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
            <div>
              <span className={cn(typography.body.small, "font-bold", colors.text.inverse)}>{s.userName}</span>
              <p className={cn(typography.label.small, colors.text.secondary, "mt-0.5")}>{surveyCampaigns.find(c => c.id === s.campaignId)?.title || "Unknown Survey"} &bull; {new Date(s.submittedAt).toLocaleDateString()}</p>
            </div>
            <span className={cn(typography.label.small, colors.text.muted)}>{s.answers.length} answers</span>
          </div>
        ))}
      </div>
    </div>
  )
}
