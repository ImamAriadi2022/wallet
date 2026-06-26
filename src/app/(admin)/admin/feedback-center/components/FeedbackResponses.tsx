"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { MessageSquareText, Trash2 } from "lucide-react"

export default function FeedbackResponses() {
  const { surveyCampaigns, surveySubmissions, deleteSurveySubmission } = useApp()

  return (
    <div className="space-y-6">
      {surveySubmissions.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <MessageSquareText className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
          <p className="text-xs text-zinc-500 font-bold">Belum ada responses.</p>
        </div>
      ) : (
        surveySubmissions.map(sub => {
          const campaign = surveyCampaigns.find(c => c.id === sub.campaignId)
          return (
            <div key={sub.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-white">{sub.userName}</span>
                  <span className="text-[10px] text-zinc-500 ml-3">{campaign?.title || "Unknown"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-zinc-500">{new Date(sub.submittedAt).toLocaleString()}</span>
                  <button onClick={() => deleteSurveySubmission(sub.id)} className="p-1 text-zinc-500 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="space-y-2">
                {sub.answers.map(a => (
                  <div key={a.questionId} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <span className="text-[10px] font-bold text-zinc-400 block">{a.question}</span>
                    <span className="text-xs text-white font-bold mt-1 block">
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
