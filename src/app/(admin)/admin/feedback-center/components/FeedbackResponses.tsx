"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { MessageSquareText, Trash2 } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
export default function FeedbackResponses() {
  const { surveyCampaigns, surveySubmissions, deleteSurveySubmission } = useApp()

  return (
    <div className={cn("space-y-6")}>
      {surveySubmissions.length === 0 ? (
        <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-8 text-center")}>
          <MessageSquareText className={cn("w-8 h-8 mx-auto mb-3", colors.text.muted)} />
          <p className={cn(typography.body.small, "font-bold", colors.text.muted)}>Belum ada responses.</p>
        </div>
      ) : (
        surveySubmissions.map(sub => {
          const campaign = surveyCampaigns.find(c => c.id === sub.campaignId)
          return (
            <div key={sub.id} className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
              <div className={cn("flex items-center justify-between")}>
                <div>
                  <span className={cn(typography.title.small, "font-bold", colors.text.inverse)}>{sub.userName}</span>
                  <span className={cn(typography.label.small, colors.text.secondary, "ml-3")}>{campaign?.title || "Unknown"}</span>
                </div>
                <div className={cn("flex items-center gap-3")}>
                  <span className={cn(typography.label.small, colors.text.secondary)}>{new Date(sub.submittedAt).toLocaleString()}</span>
                  <button onClick={() => deleteSurveySubmission(sub.id)} className={cn("p-1", colors.text.muted, "hover:text-red-400")}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className={cn("space-y-2")}>
                {sub.answers.map(a => (
                  <div key={a.questionId} className={cn("p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                    <span className={cn(typography.label.small, "font-bold block", colors.text.secondary)}>{a.question}</span>
                    <span className={cn(typography.body.small, "font-bold mt-1 block", colors.text.inverse)}>
                      {Array.isArray(a.answer) ? a.answer.join(", ") : a.answer}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
