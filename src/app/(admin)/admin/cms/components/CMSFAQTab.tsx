"use client"

import { useApp } from "@/context/AppContext"
import { Plus, Trash2 } from "lucide-react"

const inputClass = "w-full bg-[var(--surface-secondary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-[var(--text-secondary)] mb-1.5 block"
const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSFAQTab() {
  const { landingContent, updateLandingFAQ, addLandingFAQ, deleteLandingFAQ } = useApp()

  return (
    <div>
      {landingContent.faqs.map((q) => (
        <div key={q.id} className={sectionClass}>
          <div className="flex items-start justify-between mb-4">
            <h4 className="font-bold">{q.question}</h4>
            <button
              onClick={() => deleteLandingFAQ(q.id)}
              className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className={labelClass}>Question</label>
              <input
                className={inputClass}
                value={q.question}
                onChange={(e) => updateLandingFAQ(q.id, { question: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Answer</label>
              <textarea
                rows={4}
                className={inputClass}
                value={q.answer}
                onChange={(e) => updateLandingFAQ(q.id, { answer: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}
      <button
        onClick={() =>
          addLandingFAQ({
            id: `q-${Date.now()}`,
            question: "Pertanyaan Baru",
            answer: "Jawaban",
            order: landingContent.faqs.length + 1,
          })
        }
        className="flex items-center gap-2 px-4 py-2.5 bg-[var(--surface-secondary)] border border-dashed border-[var(--border)] rounded-xl text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-violet-500/30 transition-colors w-full justify-center"
      >
        <Plus className="w-4 h-4" />
        Tambah FAQ
      </button>
    </div>
  )
}
