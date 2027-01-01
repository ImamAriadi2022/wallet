"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import type { SurveyCampaign, SurveyAnswer, SurveySubmission } from "@/types"
import { MessageSquareText, Check, Send, Star } from "lucide-react"

export default function SettingsFeedback() {
  const { moduleFlags, surveyCampaigns, surveySubmissions, currentUser, submitSurvey } = useApp()

  if (moduleFlags.feedback === "DISABLED") {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-8 text-center space-y-2.5 shadow-[var(--shadow-card)]">
        <MessageSquareText className="w-8 h-8 text-[var(--text-tertiary)] mx-auto" strokeWidth={1.5} />
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Belum ada survey aktif saat ini.</h3>
        <p className="text-[13px] text-[var(--text-secondary)]">Fitur feedback sedang dinonaktifkan oleh administrator.</p>
      </div>
    )
  }

  const activeSurveys = surveyCampaigns.filter(c => c.status === "ACTIVE")

  if (activeSurveys.length === 0) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-8 text-center space-y-2.5 shadow-[var(--shadow-card)]">
        <MessageSquareText className="w-8 h-8 text-[var(--text-tertiary)] mx-auto" strokeWidth={1.5} />
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Belum ada survey aktif saat ini.</h3>
        <p className="text-[13px] text-[var(--text-secondary)]">Silakan cek kembali nanti untuk survey terbaru.</p>
      </div>
    )
  }

  return activeSurveys.map(campaign => {
    const alreadySubmitted = surveySubmissions.some(
      s => s.campaignId === campaign.id && s.userId === currentUser.username
    )
    if (alreadySubmitted) {
      return (
        <div key={campaign.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-6 text-center space-y-2.5 shadow-[var(--shadow-card)]">
          <Check className="w-8 h-8 text-[var(--success)] mx-auto" strokeWidth={1.75} />
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{campaign.title}</h3>
          <p className="text-[13px] text-[var(--text-secondary)]">Anda sudah mengisi survey ini. Terima kasih atas partisipasi Anda!</p>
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
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-8 text-center space-y-2.5 shadow-[var(--shadow-card)]">
        <Send className="w-8 h-8 text-[var(--success)] mx-auto" strokeWidth={1.75} />
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Feedback Terkirim!</h3>
        <p className="text-[13px] text-[var(--text-secondary)]">Terima kasih atas saran dan masukan Anda untuk NexAI.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-6 space-y-6 shadow-[var(--shadow-card)]">
      <div>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{campaign.title}</h3>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1">{campaign.description}</p>
      </div>

      {campaign.questions.map((q, idx) => (
        <div key={q.id} className="space-y-2">
          <label className="text-[13px] font-medium text-[var(--text-primary)] flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] text-[11px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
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
                  className={`p-2 rounded-[8px] transition-colors cursor-pointer ${
                    answers[q.id] === String(star)
                      ? "text-[var(--warning)] bg-[var(--surface-secondary)] border border-[var(--border)]"
                      : "text-[var(--text-tertiary)] hover:text-[var(--warning)]"
                  }`}
                >
                  <Star className={`w-5 h-5 ${answers[q.id] === String(star) ? "fill-current" : ""}`} strokeWidth={1.75} />
                </button>
              ))}
            </div>
          )}

          {q.type === "yes_no" && (
            <div className="flex gap-2.5">
              {["yes", "no"].map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`px-4 py-2 rounded-[8px] text-[13px] font-medium transition-colors border cursor-pointer ${
                    answers[q.id] === opt
                      ? "bg-[var(--accent)] text-[var(--primary-foreground)] border-[var(--accent)]"
                      : "bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--separator)]"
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
                  className={`w-full text-left px-4 py-2.5 rounded-[10px] text-[13px] font-medium transition-colors border cursor-pointer ${
                    answers[q.id] === opt
                      ? "bg-[var(--accent)] text-[var(--primary-foreground)] border-[var(--accent)]"
                      : "bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--separator)]"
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
                    className={`w-full text-left px-4 py-2.5 rounded-[10px] text-[13px] font-medium transition-colors border cursor-pointer ${
                      isSelected
                        ? "bg-[var(--accent)] text-[var(--primary-foreground)] border-[var(--accent)]"
                        : "bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--separator)]"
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
              className="nx-input"
              placeholder="Ketik jawaban Anda..."
            />
          )}

          {q.type === "textarea" && (
            <textarea
              value={(answers[q.id] as string) || ""}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
              rows={3}
              className="nx-textarea resize-none"
              placeholder="Ketik jawaban Anda..."
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        className="w-full nx-button-primary min-h-[42px]"
      >
        <Send className="w-4 h-4" strokeWidth={1.75} />
        Kirim Feedback
      </button>
    </form>
  )
}
