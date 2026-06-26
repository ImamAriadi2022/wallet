"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { MessageSquareText, Activity, Star, Target } from "lucide-react"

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <MessageSquareText className="w-5 h-5 text-amber-400" />
          <div>
            <span className="text-[9px] uppercase font-black text-zinc-500">Total Responses</span>
            <h3 className="text-2xl font-black text-white mt-1">{totalResponses}</h3>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <Activity className="w-5 h-5 text-emerald-400" />
          <div>
            <span className="text-[9px] uppercase font-black text-zinc-500">Active Surveys</span>
            <h3 className="text-2xl font-black text-white mt-1">{activeCampaigns.length}</h3>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <Star className="w-5 h-5 text-yellow-400" />
          <div>
            <span className="text-[9px] uppercase font-black text-zinc-500">Avg Satisfaction</span>
            <h3 className="text-2xl font-black text-white mt-1">{avgSatisfaction} <span className="text-sm text-zinc-500">/5</span></h3>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <Target className="w-5 h-5 text-violet-400" />
          <div>
            <span className="text-[9px] uppercase font-black text-zinc-500">Total Surveys</span>
            <h3 className="text-2xl font-black text-white mt-1">{surveyCampaigns.length}</h3>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Active Surveys</h3>
        {activeCampaigns.length === 0 ? (
          <p className="text-xs text-zinc-500">Tidak ada survey aktif saat ini.</p>
        ) : (
          activeCampaigns.map(c => (
            <div key={c.id} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
              <div>
                <span className="text-xs font-bold text-white">{c.title}</span>
                <p className="text-[10px] text-zinc-400 mt-0.5">{c.questions.length} questions • {surveySubmissions.filter(s => s.campaignId === c.id).length} responses</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${c.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>
                {c.status}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Recent Submissions</h3>
        {surveySubmissions.slice(0, 5).map(s => (
          <div key={s.id} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
            <div>
              <span className="text-xs font-bold text-white">{s.userName}</span>
              <p className="text-[10px] text-zinc-400 mt-0.5">{surveyCampaigns.find(c => c.id === s.campaignId)?.title || "Unknown Survey"} • {new Date(s.submittedAt).toLocaleDateString()}</p>
            </div>
            <span className="text-[10px] text-zinc-500">{s.answers.length} answers</span>
          </div>
        ))}
      </div>
    </div>
  )
}
