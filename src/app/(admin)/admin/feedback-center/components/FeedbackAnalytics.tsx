"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import {
  Star, ThumbsUp, HelpCircle, HeartPulse,
  Lightbulb, Sparkles,
} from "lucide-react"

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
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-400" />
          Module Satisfaction Scores
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {["Finance", "Travel", "Goals", "AI"].map(mod => {
            const ratings = surveySubmissions.flatMap(s =>
              s.answers.filter(a => a.question.toLowerCase().includes(mod.toLowerCase()) && a.type === "rating")
            ).map(a => Number(a.answer)).filter(n => !isNaN(n))
            const avg = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A"
            return (
              <div key={mod} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                <span className="text-[10px] font-bold text-zinc-400">{mod}</span>
                <div className="text-lg font-black text-white mt-1">{avg} <span className="text-xs text-zinc-500">/5</span></div>
                <p className="text-[9px] text-zinc-500 mt-1">{ratings.length} ratings</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ThumbsUp className="w-4 h-4 text-emerald-400" />
          Feature Popularity (Most Used)
        </h3>
        <div className="space-y-2">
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
              <div key={feat} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-zinc-500">#{idx + 1}</span>
                  <span className="text-xs font-bold text-white">{feat}</span>
                </div>
                <span className="text-[10px] text-amber-400 font-bold">{count} votes</span>
              </div>
            ))
          })()}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-red-400" />
          Pain Point Analysis (Reported Issues)
        </h3>
        <div className="space-y-2">
          {surveySubmissions.flatMap(s =>
            s.answers.filter(a => a.type === "text")
          ).length === 0 ? (
            <p className="text-xs text-zinc-500">Belum ada data text feedback.</p>
          ) : (
            surveySubmissions.flatMap(s =>
              s.answers.filter(a => a.type === "text").map(a => ({
                user: s.userName,
                text: a.answer as string,
              }))
            ).map((item, idx) => (
              <div key={idx} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <span className="text-[9px] text-zinc-500 font-bold">{item.user}</span>
                <p className="text-xs text-white mt-1">{`\u201C${item.text}\u201D`}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-green-400" />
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
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-zinc-950 border-4 border-emerald-500 flex items-center justify-center">
                <span className="text-2xl font-black text-white">{totalScore}</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-8"><span className="text-[10px] text-zinc-400">Satisfaction</span><span className="text-[10px] font-bold text-white">{satisfactionScore.toFixed(0)}/40</span></div>
                <div className="flex items-center justify-between gap-8"><span className="text-[10px] text-zinc-400">Feature Adoption</span><span className="text-[10px] font-bold text-white">{adoptionScore.toFixed(0)}/20</span></div>
                <div className="flex items-center justify-between gap-8"><span className="text-[10px] text-zinc-400">Survey Completion</span><span className="text-[10px] font-bold text-white">{completionScore.toFixed(0)}/20</span></div>
                <div className="flex items-center justify-between gap-8"><span className="text-[10px] text-zinc-400">Sentiment</span><span className="text-[10px] font-bold text-white">{sentimentScore.toFixed(0)}/20</span></div>
              </div>
            </div>
          )
        })()}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          Product Insights
        </h3>
        <div className="space-y-2">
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
              <div key={idx} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-start gap-3">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-white">{insight}</p>
              </div>
            )) : <p className="text-xs text-zinc-500">Belum cukup data untuk insight.</p>
          })()}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          Recommended Next Improvements
        </h3>
        <div className="space-y-2">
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
              <div key={idx} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center gap-3">
                <Sparkles className={`w-4 h-4 shrink-0 ${
                  r.priority === "Prioritas Tinggi" ? "text-red-400" : r.priority === "Prioritas Sedang" ? "text-amber-400" : "text-green-400"
                }`} />
                <div>
                  <span className="text-xs text-white">{item}</span>
                  <span className={`text-[8px] ml-2 font-black uppercase ${
                    r.priority === "Prioritas Tinggi" ? "text-red-400" : r.priority === "Prioritas Sedang" ? "text-amber-400" : "text-green-400"
                  }`}>({r.priority})</span>
                </div>
              </div>
            )))
          })()}
        </div>
      </div>
    </div>
  )
}
