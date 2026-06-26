"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, X } from "lucide-react"
import type { SurveyCampaign, SurveyQuestion } from "@/types"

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
    <div className="space-y-6">
      <button
        onClick={() => setShowAddCampaign(!showAddCampaign)}
        className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
      >
        <Plus className="w-4 h-4" />
        {showAddCampaign ? "Cancel" : "New Survey Campaign"}
      </button>

      <AnimatePresence>
        {showAddCampaign && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Title</label>
                  <input type="text" required value={newCampaign.title} onChange={e => setNewCampaign(p => ({ ...p, title: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" placeholder="Q3 Product Feedback" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Status</label>
                  <select value={newCampaign.status} onChange={e => setNewCampaign(p => ({ ...p, status: e.target.value as SurveyCampaign["status"] }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500">
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Start Date</label>
                  <input type="date" required value={newCampaign.startDate} onChange={e => setNewCampaign(p => ({ ...p, startDate: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">End Date</label>
                  <input type="date" required value={newCampaign.endDate} onChange={e => setNewCampaign(p => ({ ...p, endDate: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-500">Description</label>
                <textarea value={newCampaign.description} onChange={e => setNewCampaign(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" />
              </div>
              <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all">Create Campaign</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {surveyCampaigns.map(campaign => (
        <div key={campaign.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{campaign.title}</h3>
                <p className="text-[10px] text-zinc-400">{campaign.description} • {campaign.startDate} to {campaign.endDate} • {campaign.questions.length} questions</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={campaign.status}
                onChange={e => handleCampaignStatus(campaign.id, e.target.value as SurveyCampaign["status"])}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-1 text-[10px] font-bold text-white outline-none focus:border-amber-500"
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="CLOSED">Closed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
              <button onClick={() => deleteSurveyCampaign(campaign.id)} className="p-1.5 bg-zinc-800 hover:bg-red-500/20 rounded-xl text-zinc-400 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {campaign.questions.map((q, idx) => (
              <div key={q.id} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-zinc-500 font-bold w-5">{idx + 1}.</span>
                  <div>
                    <span className="text-xs font-bold text-white">{q.question}</span>
                    <span className="text-[9px] text-zinc-500 ml-2 uppercase">({q.type})</span>
                    {q.options && q.options.length > 0 && (
                      <span className="text-[9px] text-zinc-500 ml-2">{q.options.join(", ")}</span>
                    )}
                  </div>
                </div>
                <button onClick={() => deleteSurveyQuestion(campaign.id, q.id)} className="p-1 text-zinc-500 hover:text-red-400 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {showAddQuestion === campaign.id && (
              <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} onSubmit={e => handleAddQuestion(campaign.id, e)} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[9px] font-black uppercase text-zinc-500">Question</label>
                    <input type="text" required value={newQuestion.question} onChange={e => setNewQuestion(p => ({ ...p, question: e.target.value }))} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" placeholder="Seberapa puas Anda..." />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-zinc-500">Type</label>
                    <select value={newQuestion.type} onChange={e => setNewQuestion(p => ({ ...p, type: e.target.value as SurveyQuestion["type"] }))} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500">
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
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-zinc-500">Options (comma separated)</label>
                    <input type="text" value={newQuestion.options} onChange={e => setNewQuestion(p => ({ ...p, options: e.target.value }))} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-500" placeholder="Finance, Travel, Goals" />
                  </div>
                )}
                <div className="flex gap-2">
                  <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all">Add Question</button>
                  <button type="button" onClick={() => setShowAddQuestion(null)} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all">Cancel</button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <button
            onClick={() => setShowAddQuestion(showAddQuestion === campaign.id ? null : campaign.id)}
            className="flex items-center gap-1 text-[10px] font-bold text-amber-400 hover:text-amber-300 transition-colors"
          >
            <Plus className="w-3 h-3" />
            Add Question
          </button>
        </div>
      ))}
    </div>
  )
}
