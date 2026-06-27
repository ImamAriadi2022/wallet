"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, X } from "lucide-react"
import type { SurveyCampaign, SurveyQuestion } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
export default function FeedbackSurveys() {
  const {
    surveyCampaigns,
    addSurveyCampaign, updateSurveyCampaign, deleteSurveyCampaign,
    addSurveyQuestion, deleteSurveyQuestion,
  } = useApp()

  const [showAddCampaign, setShowAddCampaign] = useState(false)
  const [showAddQuestion, setShowAddQuestion] = useState<string | null>(null)
  const [newCampaign, setNewCampaign] = useState<{ title: string; description: string; startDate: string; endDate: string; status: SurveyCampaign["status"] }>({
    title: "", description: "", startDate: "", endDate: "", status: "DRAFT",
  })
  const [newQuestion, setNewQuestion] = useState({ question: "", type: "text" as SurveyQuestion["type"], options: "" })

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault()
    const campaign: SurveyCampaign = {
      id: `camp-${Date.now()}`,
      ...newCampaign,
      questions: [],
      createdAt: new Date().toISOString(),
    }
    addSurveyCampaign(campaign)
    setNewCampaign({ title: "", description: "", startDate: "", endDate: "", status: "DRAFT" })
    setShowAddCampaign(false)
  }

  const handleAddQuestion = (campaignId: string, e: React.FormEvent) => {
    e.preventDefault()
    const question: SurveyQuestion = {
      id: `q-${Date.now()}`,
      question: newQuestion.question,
      type: newQuestion.type,
      options: ["single_choice", "multiple_choice"].includes(newQuestion.type) ? newQuestion.options.split(",").map(o => o.trim()).filter(Boolean) : [],
      order: (surveyCampaigns.find(c => c.id === campaignId)?.questions.length || 0) + 1,
    }
    addSurveyQuestion(campaignId, question)
    setNewQuestion({ question: "", type: "text", options: "" })
    setShowAddQuestion(null)
  }

  const handleCampaignStatus = (campaignId: string, status: SurveyCampaign["status"]) => {
    updateSurveyCampaign(campaignId, { status })
  }

  return (
    <div className={cn("space-y-6")}>
      <button
        onClick={() => setShowAddCampaign(!showAddCampaign)}
        className={cn("flex items-center gap-2 px-4 py-2 transition-all", colors.warning.bg, colors.text.inverse, radius.xl, typography.body.small, "font-bold", colors.warning.hover)}
      >
        <Plus className="w-4 h-4" />
        {showAddCampaign ? "Cancel" : "New Survey Campaign"}
      </button>

      <AnimatePresence>
        {showAddCampaign && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6")}>
            <form onSubmit={handleCreateCampaign} className={cn("space-y-4")}>
              <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-4")}>
                <div className={cn("space-y-1")}>
                  <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Title</label>
                  <input type="text" required value={newCampaign.title} onChange={e => setNewCampaign(p => ({ ...p, title: e.target.value }))} className={cn("w-full px-3 py-2 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} placeholder="Q3 Product Feedback" />
                </div>
                <div className={cn("space-y-1")}>
                  <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Status</label>
                  <select value={newCampaign.status} onChange={e => setNewCampaign(p => ({ ...p, status: e.target.value as SurveyCampaign["status"] }))} className={cn("w-full px-3 py-2 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)}>
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                  </select>
                </div>
                <div className={cn("space-y-1")}>
                  <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Start Date</label>
                  <input type="date" required value={newCampaign.startDate} onChange={e => setNewCampaign(p => ({ ...p, startDate: e.target.value }))} className={cn("w-full px-3 py-2 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} />
                </div>
                <div className={cn("space-y-1")}>
                  <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>End Date</label>
                  <input type="date" required value={newCampaign.endDate} onChange={e => setNewCampaign(p => ({ ...p, endDate: e.target.value }))} className={cn("w-full px-3 py-2 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} />
                </div>
              </div>
              <div className={cn("space-y-1")}>
                <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Description</label>
                <textarea value={newCampaign.description} onChange={e => setNewCampaign(p => ({ ...p, description: e.target.value }))} rows={2} className={cn("w-full px-3 py-2 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} />
              </div>
              <button type="submit" className={cn("px-4 py-2 transition-all", colors.warning.bg, colors.text.inverse, radius.xl, typography.body.small, "font-bold", colors.warning.hover)}>Create Campaign</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {surveyCampaigns.map(campaign => (
        <div key={campaign.id} className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
          <div className={cn("flex items-center justify-between")}>
            <div className={cn("flex items-center gap-3")}>
              <div>
                <h3 className={cn(typography.title.small, "font-bold", colors.text.inverse)}>{campaign.title}</h3>
                <p className={cn(typography.label.small, colors.text.secondary)}>{campaign.description} &bull; {campaign.startDate} to {campaign.endDate} &bull; {campaign.questions.length} questions</p>
              </div>
            </div>
            <div className={cn("flex items-center gap-2")}>
              <select
                value={campaign.status}
                onChange={e => handleCampaignStatus(campaign.id, e.target.value as SurveyCampaign["status"])}
                className={cn("px-2 py-1 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.label.small, "font-bold", colors.text.inverse, colors.border.focus)}
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="CLOSED">Closed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
              <button onClick={() => deleteSurveyCampaign(campaign.id)} className={cn("p-1.5 transition-colors", radius.xl, "bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400")}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className={cn("space-y-2")}>
            {campaign.questions.map((q, idx) => (
              <div key={q.id} className={cn("flex items-center justify-between p-3", colors.background.DEFAULT, colors.border.light, radius.xl)}>
                <div className={cn("flex items-center gap-3")}>
                  <span className={cn(typography.label.small, "font-bold w-5", colors.text.muted)}>{idx + 1}.</span>
                  <div>
                    <span className={cn(typography.body.small, "font-bold", colors.text.inverse)}>{q.question}</span>
                    <span className={cn(typography.label.small, colors.text.muted, "ml-2 uppercase")}>({q.type})</span>
                    {q.options && q.options.length > 0 && (
                      <span className={cn(typography.label.small, colors.text.muted, "ml-2")}>{q.options.join(", ")}</span>
                    )}
                  </div>
                </div>
                <button onClick={() => deleteSurveyQuestion(campaign.id, q.id)} className={cn("p-1 transition-colors", colors.text.muted, "hover:text-red-400")}>
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {showAddQuestion === campaign.id && (
              <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} onSubmit={e => handleAddQuestion(campaign.id, e)} className={cn("p-4", colors.background.DEFAULT, colors.border.light, radius.xl, "space-y-3")}>
                <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-3")}>
                  <div className={cn("space-y-1 md:col-span-2")}>
                    <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Question</label>
                    <input type="text" required value={newQuestion.question} onChange={e => setNewQuestion(p => ({ ...p, question: e.target.value }))} className={cn("w-full px-3 py-2 outline-none", colors.surface.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} placeholder="Seberapa puas Anda..." />
                  </div>
                  <div className={cn("space-y-1")}>
                    <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Type</label>
                    <select value={newQuestion.type} onChange={e => setNewQuestion(p => ({ ...p, type: e.target.value as SurveyQuestion["type"] }))} className={cn("w-full px-3 py-2 outline-none", colors.surface.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)}>
                      <option value="text">Text</option>
                      <option value="textarea">Textarea</option>
                      <option value="rating">Rating (1-5)</option>
                      <option value="single_choice">Single Choice</option>
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="yes_no">Yes / No</option>
                    </select>
                  </div>
                </div>
                {["single_choice", "multiple_choice"].includes(newQuestion.type) && (
                  <div className={cn("space-y-1")}>
                    <label className={cn(typography.label.small, "font-black uppercase", colors.text.muted)}>Options (comma separated)</label>
                    <input type="text" value={newQuestion.options} onChange={e => setNewQuestion(p => ({ ...p, options: e.target.value }))} className={cn("w-full px-3 py-2 outline-none", colors.surface.DEFAULT, colors.border.light, radius.xl, typography.body.small, "font-bold", colors.text.inverse, colors.border.focus)} placeholder="Finance, Travel, Goals" />
                  </div>
                )}
                <div className={cn("flex gap-2")}>
                  <button type="submit" className={cn("px-3 py-1.5 transition-all", colors.warning.bg, colors.text.inverse, radius.xl, typography.label.small, "font-bold", colors.warning.hover)}>Add Question</button>
                  <button type="button" onClick={() => setShowAddQuestion(null)} className={cn("px-3 py-1.5 transition-all", radius.xl, typography.label.small, "font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-400")}>Cancel</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <button
            onClick={() => setShowAddQuestion(showAddQuestion === campaign.id ? null : campaign.id)}
            className={cn("flex items-center gap-1 transition-colors", typography.label.small, "font-bold text-amber-400 hover:text-amber-300")}
          >
            <Plus className="w-3 h-3" />
            Add Question
          </button>
        </div>
      ))}
    </div>
  )
}
