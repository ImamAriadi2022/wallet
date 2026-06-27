"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import {
  Star, ThumbsUp, HelpCircle, HeartPulse,
  Lightbulb, Sparkles,
} from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
export default function FeedbackAnalytics() {
  const { surveyCampaigns, surveySubmissions } = useApp()

  const activeCampaigns = surveyCampaigns.filter(c => c.status === "ACTIVE")
  const avgSatisfaction = (() => {
    const ratings = surveySubmissions.flatMap(s =>
      s.answers.filter(a => a.type === "rating").map(a => Number(a.answer))
    ).filter(n => !isNaN(n))
    return ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A"
  })()

  return (
    <div className={cn("space-y-6")}>
      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <Star className={cn("w-4 h-4 text-yellow-400")} />
          Module Satisfaction Scores
        </h3>
        <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4")}>
          {["Finance", "Travel", "Goals", "AI"].map(mod => {
            const ratings = surveySubmissions.flatMap(s =>
              s.answers.filter(a => a.question.toLowerCase().includes(mod.toLowerCase()) && a.type === "rating")
            ).map(a => Number(a.answer)).filter(n => !isNaN(n))
            const avg = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A"
            return (
              <div key={mod} className={cn("p-4", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <span className={cn(typography.label.small, "font-bold", colors.text.secondary)}>{mod}</span>
                <div className={cn("text-lg font-black mt-1", colors.text.inverse)}>{avg} <span className={cn(typography.body.small, colors.text.secondary)}>/5</span></div>
                <p className={cn(typography.label.small, colors.text.muted, "mt-1")}>{ratings.length} ratings</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <ThumbsUp className={cn("w-4 h-4 text-emerald-400")} />
          Feature Popularity (Most Used)
        </h3>
        <div className={cn("space-y-2")}>
          {(() => {
            const featureCounts: Record<string, number> = {}
            surveySubmissions.forEach(s => {
              s.answers.forEach(a => {
                if (a.type === "single_choice") {
                  const val = a.answer as string
                  featureCounts[val] = (featureCounts[val] || 0) + 1
                }
                if (a.type === "multiple_choice") {
                  (a.answer as string[]).forEach(v => {
                    featureCounts[v] = (featureCounts[v] || 0) + 1
                  })
                }
              })
            })
            return Object.entries(featureCounts).sort((a, b) => b[1] - a[1]).map(([feat, count], idx) => (
              <div key={feat} className={cn("flex items-center justify-between p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <div className={cn("flex items-center gap-3")}>
                  <span className={cn(typography.label.small, "font-black", colors.text.muted)}>#{idx + 1}</span>
                  <span className={cn(typography.body.small, "font-bold", colors.text.inverse)}>{feat}</span>
                </div>
                <span className={cn(typography.label.small, "font-bold text-amber-400")}>{count} votes</span>
              </div>
            ))
          })()}
        </div>
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <HelpCircle className={cn("w-4 h-4 text-red-400")} />
          Pain Point Analysis (Reported Issues)
        </h3>
        <div className={cn("space-y-2")}>
          {surveySubmissions.flatMap(s =>
            s.answers.filter(a => a.type === "text")
          ).length === 0 ? (
            <p className={cn(typography.body.small, colors.text.muted)}>Belum ada data text feedback.</p>
          ) : (
            surveySubmissions.flatMap(s =>
              s.answers.filter(a => a.type === "text").map(a => ({
                user: s.userName,
                text: a.answer as string,
              }))
            ).map((item, idx) => (
              <div key={idx} className={cn("p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <span className={cn(typography.label.small, "font-bold", colors.text.muted)}>{item.user}</span>
                <p className={cn(typography.body.small, "mt-1", colors.text.inverse)}>{`\u201C${item.text}\u201D`}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <HeartPulse className={cn("w-4 h-4 text-green-400")} />
          Product Health Score
        </h3>
        {(() => {
          const satisfactionScore = avgSatisfaction !== "N/A" ? (Number(avgSatisfaction) / 5) * 40 : 0
          const adoptionScore = surveyCampaigns.length > 0 ? Math.min((activeCampaigns.length / surveyCampaigns.length) * 20, 20) : 0
          const completionScore = surveySubmissions.length > 0 ? Math.min((surveySubmissions.length / (activeCampaigns.length * 3)) * 20, 20) : 0
          const sentimentScore = (() => {
            const yesAnswers = surveySubmissions.flatMap(s => s.answers.filter(a => a.type === "yes_no"))
            if (yesAnswers.length === 0) return 0
            const positive = yesAnswers.filter(a => a.answer === "yes").length
            return (positive / yesAnswers.length) * 20
          })()
          const totalScore = Math.round(satisfactionScore + adoptionScore + completionScore + sentimentScore)
          return (
            <div className={cn("flex items-center gap-6")}>
              <div className={cn("w-24 h-24 flex items-center justify-center", colors.background.DEFAULT, radius.full, "border-4 border-emerald-500")}>
                <span className={cn("text-2xl font-black", colors.text.inverse)}>{totalScore}</span>
              </div>
              <div className={cn("space-y-1")}>
                <div className={cn("flex items-center justify-between gap-8")}><span className={cn(typography.label.small, colors.text.secondary)}>Satisfaction</span><span className={cn(typography.label.small, "font-bold", colors.text.inverse)}>{satisfactionScore.toFixed(0)}/40</span></div>
                <div className={cn("flex items-center justify-between gap-8")}><span className={cn(typography.label.small, colors.text.secondary)}>Feature Adoption</span><span className={cn(typography.label.small, "font-bold", colors.text.inverse)}>{adoptionScore.toFixed(0)}/20</span></div>
                <div className={cn("flex items-center justify-between gap-8")}><span className={cn(typography.label.small, colors.text.secondary)}>Survey Completion</span><span className={cn(typography.label.small, "font-bold", colors.text.inverse)}>{completionScore.toFixed(0)}/20</span></div>
                <div className={cn("flex items-center justify-between gap-8")}><span className={cn(typography.label.small, colors.text.secondary)}>Sentiment</span><span className={cn(typography.label.small, "font-bold", colors.text.inverse)}>{sentimentScore.toFixed(0)}/20</span></div>
              </div>
            </div>
          )
        })()}
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <Lightbulb className={cn("w-4 h-4 text-amber-400")} />
          Product Insights
        </h3>
        <div className={cn("space-y-2")}>
          {(() => {
            const insights: string[] = []
            const featureCounts: Record<string, number> = {}
            surveySubmissions.forEach(s => {
              s.answers.forEach(a => {
                if (a.type === "single_choice") featureCounts[a.answer as string] = (featureCounts[a.answer as string] || 0) + 1
                if (a.type === "multiple_choice") (a.answer as string[]).forEach(v => { featureCounts[v] = (featureCounts[v] || 0) + 1 })
              })
            })
            const sorted = Object.entries(featureCounts).sort((a, b) => b[1] - a[1])
            if (sorted.length > 0) insights.push(`Users sangat menyukai fitur ${sorted[0][0]}.`)
            if (sorted.length > 1) insights.push(`Fitur ${sorted[sorted.length - 1][0]} memiliki engagement rendah.`)
            if (avgSatisfaction !== "N/A") {
              const num = Number(avgSatisfaction)
              if (num >= 4.5) insights.push("Tingkat kepuasan pengguna sangat tinggi.")
              else if (num >= 3.5) insights.push("Tingkat kepuasan pengguna cukup baik, masih ada ruang untuk peningkatan.")
              else insights.push("Tingkat kepuasan pengguna perlu ditingkatkan.")
            }
            const textFeedbacks = surveySubmissions.flatMap(s => s.answers.filter(a => a.type === "text").map(a => a.answer as string))
            if (textFeedbacks.length > 0) insights.push(`Terdapat ${textFeedbacks.length} saran dari pengguna untuk pengembangan produk.`)
            return insights.length > 0 ? insights.map((insight, idx) => (
              <div key={idx} className={cn("p-3 flex items-start gap-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <Lightbulb className={cn("w-4 h-4 shrink-0 mt-0.5 text-amber-400")} />
                <p className={cn(typography.body.small, colors.text.inverse)}>{insight}</p>
              </div>
            )) : <p className={cn(typography.body.small, colors.text.muted)}>Belum cukup data untuk insight.</p>
          })()}
        </div>
      </div>

      <div className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, "font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <Sparkles className={cn("w-4 h-4 text-purple-400")} />
          Recommended Next Improvements
        </h3>
        <div className={cn("space-y-2")}>
          {(() => {
            const recs: { priority: string; items: string[] }[] = []
            surveySubmissions.forEach(s => {
              s.answers.filter(a => a.type === "text").forEach(a => {
                const text = (a.answer as string).toLowerCase()
                if (text.includes("tambah") || text.includes("integrasi")) {/* unused but kept */}
              })
            })
            const textCount = surveySubmissions.flatMap(s => s.answers.filter(a => a.type === "text")).length
            if (textCount > 0) recs.push({ priority: "Prioritas Tinggi", items: ["Tingkatkan kualitas fitur berdasarkan saran pengguna", "Perbaiki area yang paling sering dikeluhkan"] })
            if (avgSatisfaction !== "N/A" && Number(avgSatisfaction) < 4) recs.push({ priority: "Prioritas Sedang", items: ["Tingkatkan pengalaman pengguna pada modul dengan rating rendah"] })
            recs.push({ priority: "Prioritas Rendah", items: ["Eksplorasi fitur baru berdasarkan request pengguna"] })
            return recs.flatMap(r => r.items.map((item, idx) => (
              <div key={idx} className={cn("p-3 flex items-center gap-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <Sparkles className={cn("w-4 h-4 shrink-0", {
                  "text-red-400": r.priority === "Prioritas Tinggi",
                  "text-amber-400": r.priority === "Prioritas Sedang",
                  "text-green-400": r.priority === "Prioritas Rendah",
                })} />
                <div>
                  <span className={cn(typography.body.small, colors.text.inverse)}>{item}</span>
                  <span className={cn("ml-2 text-[8px] font-black uppercase", {
                    "text-red-400": r.priority === "Prioritas Tinggi",
                    "text-amber-400": r.priority === "Prioritas Sedang",
                    "text-green-400": r.priority === "Prioritas Rendah",
                  })}>({r.priority})</span>
                </div>
              </div>
            )))
          })()}
        </div>
      </div>
    </div>
  )
}
