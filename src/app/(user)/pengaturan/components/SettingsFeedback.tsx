"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import type { SurveyCampaign, SurveyAnswer, SurveySubmission } from "@/types"
import { MessageSquareText, Check, Send, Star } from "lucide-react"

export default function SettingsFeedback() {
  const { moduleFlags, surveyCampaigns, surveySubmissions, currentUser, submitSurvey } = useApp()

  if (moduleFlags.feedback === "DISABLED") {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
        <MessageSquareText className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Belum ada survey aktif saat ini.</h3>
        <p className="text-xs text-zinc-500">Fitur feedback sedang dinonaktifkan oleh administrator.</p>
      </div>
    )
  }

  const activeSurveys = surveyCampaigns.filter(c => c.status === "ACTIVE")

  if (activeSurveys.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
        <MessageSquareText className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Belum ada survey aktif saat ini.</h3>
        <p className="text-xs text-zinc-500">Silakan cek kembali nanti untuk survey terbaru.</p>
      </div>
    )
  }

  return activeSurveys.map(campaign => {
    const alreadySubmitted = surveySubmissions.some(
      s => s.campaignId === campaign.id && s.userId === currentUser.username
    )
    if (alreadySubmitted) {
      return (
        <div key={campaign.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 text-center space-y-4">
          <Check className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{campaign.title}</h3>
          <p className="text-xs text-zinc-500">Anda sudah mengisi survey ini. Terima kasih atas partisipasi Anda!</p>
        </div>
      )
    }
    return <FeedbackForm key={campaign.id} campaign={campaign} userName={currentUser.name} userId={currentUser.username} onSubmit={submitSurvey} />
  })
}

function FeedbackForm({ campaign, userName, userId, onSubmit }: {
  campaign: SurveyCampaign
  userName: string
  userId: string
  onSubmit: (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => Promise<SurveySubmission>
}) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const surveyAnswers: SurveyAnswer[] = campaign.questions.map(q => ({
      questionId: q.id,
      question: q.question,
      type: q.type,
      answer: answers[q.id] || (q.type === "text" || q.type === "textarea" ? "" : q.type === "multiple_choice" ? [] : ""),
    }))
    await onSubmit(campaign.id, userId, userName, surveyAnswers)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
        <Send className="w-10 h-10 text-emerald-500 mx-auto" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Feedback Terkirim!</h3>
        <p className="text-xs text-zinc-500">Terima kasih atas saran dan masukan Anda untuk NEXAI OS.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6">
      <div>
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{campaign.title}</h3>
        <p className="text-xs text-zinc-500 mt-1">{campaign.description}</p>
      </div>

      {campaign.questions.map((q, idx) => (
        <div key={q.id} className="space-y-2">
          <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-[10px] font-black flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            {q.question}
          </label>

          {q.type === "rating" && (
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: String(star) }))}
                  className={`p-2 rounded-xl transition-all ${
                    answers[q.id] === String(star)
                      ? "text-yellow-400 bg-yellow-400/10 border border-yellow-400/30"
                      : "text-zinc-300 dark:text-zinc-600 hover:text-yellow-400"
                  }`}
                >
                  <Star className={`w-6 h-6 ${answers[q.id] === String(star) ? "fill-yellow-400" : ""}`} />
                </button>
              ))}
            </div>
          )}

          {q.type === "yes_no" && (
            <div className="flex gap-3">
              {["yes", "no"].map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    answers[q.id] === opt
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                  }`}
                >
                  {opt === "yes" ? "Ya" : "Tidak"}
                </button>
              ))}
            </div>
          )}

          {q.type === "single_choice" && q.options && (
            <div className="space-y-1.5">
              {q.options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                    answers[q.id] === opt
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {q.type === "multiple_choice" && q.options && (
            <div className="space-y-1.5">
              {q.options.map(opt => {
                const selected = (answers[q.id] as string[]) || []
                const isSelected = selected.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers(a => {
                        const current = (a[q.id] as string[]) || []
                        return {
                          ...a,
                          [q.id]: isSelected
                            ? current.filter(v => v !== opt)
                            : [...current, opt],
                        }
                      })
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                    }`}
                  >
                    {isSelected ? "✓ " : ""}{opt}
                  </button>
                )
              })}
            </div>
          )}

          {q.type === "text" && (
            <input
              type="text"
              value={(answers[q.id] as string) || ""}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
              placeholder="Ketik jawaban Anda..."
            />
          )}

          {q.type === "textarea" && (
            <textarea
              value={(answers[q.id] as string) || ""}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
              rows={3}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none resize-none"
              placeholder="Ketik jawaban Anda..."
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        className="w-full nx-btn-primary-solid text-white py-3 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
      >
        <Send className="w-4 h-4" />
        Kirim Feedback
      </button>
    </form>
  )
}
