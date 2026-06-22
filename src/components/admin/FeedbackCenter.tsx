"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquareText, BarChart3, PieChart, Vote, ThumbsUp, Lightbulb,
  HeartPulse, LineChart, Plus, Trash2, Edit, Check, X, GripVertical,
  ArrowUpDown, Calendar, Users, TrendingUp, Activity, Sparkles,
  Target, FileText, Clock, Star, HelpCircle, Download,
} from "lucide-react"
import type { SurveyCampaign, SurveyQuestion, SurveyAnswer, SurveySubmission, RoadmapFeature } from "@/types"

type FbTab = "overview" | "surveys" | "responses" | "analytics" | "roadmap"

export default function FeedbackCenter() {
  const {
    surveyCampaigns, surveySubmissions, roadmapFeatures,
    addSurveyCampaign, updateSurveyCampaign, deleteSurveyCampaign,
    addSurveyQuestion, updateSurveyQuestion, deleteSurveyQuestion,
    reorderSurveyQuestions, submitSurvey, deleteSurveySubmission,
    addRoadmapFeature, updateRoadmapFeature, deleteRoadmapFeature,
    castRoadmapVote, currentUser,
  } = useApp()

  const [activeTab, setActiveTab] = useState<FbTab>("overview")
  const [showAddCampaign, setShowAddCampaign] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<string | null>(null)
  const [showAddQuestion, setShowAddQuestion] = useState<string | null>(null)

  const [newCampaign, setNewCampaign] = useState<{ title: string; description: string; startDate: string; endDate: string; status: SurveyCampaign["status"] }>({
    title: "", description: "", startDate: "", endDate: "", status: "DRAFT",
  })
  const [newQuestion, setNewQuestion] = useState({ question: "", type: "text" as SurveyQuestion["type"], options: "" })

  const activeCampaigns = surveyCampaigns.filter(c => c.status === "ACTIVE")
  const totalResponses = surveySubmissions.length
  const avgSatisfaction = (() => {
    const ratings = surveySubmissions.flatMap(s =>
      s.answers.filter(a => a.type === "rating").map(a => Number(a.answer))
    ).filter(n => !isNaN(n))
    return ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A"
  })()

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

  const campaignToEdit = editingCampaign ? surveyCampaigns.find(c => c.id === editingCampaign) : null

  const subTabs: { id: FbTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "surveys", label: "Surveys", icon: FileText },
    { id: "responses", label: "Responses", icon: MessageSquareText },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "roadmap", label: "Roadmap Voting", icon: Vote },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-wider">Feedback Center</h2>
          <p className="text-xs text-zinc-400 mt-1">Kelola survey, analisis feedback, dan roadmap produk.</p>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-b border-zinc-800 pb-3">
        {subTabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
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
      )}

      {/* SURVEYS MANAGEMENT */}
      {activeTab === "surveys" && (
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
      )}

      {/* RESPONSES */}
      {activeTab === "responses" && (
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
      )}

      {/* ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {/* Satisfaction Per Module */}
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

          {/* Feature Popularity */}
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

          {/* Pain Point Analysis */}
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

          {/* Product Health Score */}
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

          {/* Product Insights */}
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

          {/* Admin Recommendations */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Recommended Next Improvements
            </h3>
            <div className="space-y-2">
              {(() => {
                const recs: { priority: string; items: string[] }[] = []
                const painPoints: string[] = []
                surveySubmissions.forEach(s => {
                  s.answers.filter(a => a.type === "text").forEach(a => {
                    const text = (a.answer as string).toLowerCase()
                    if (text.includes("tambah") || text.includes("integrasi")) painPoints.push(a.answer as string)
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
      )}

      {/* ROADMAP VOTING */}
      {activeTab === "roadmap" && (
        <div className="space-y-6">
          <button
            onClick={() => {
              const title = prompt("Nama fitur yang diusulkan:")
              if (!title) return
              const desc = prompt("Deskripsi fitur:")
              const feature: RoadmapFeature = {
                id: `rf-${Date.now()}`,
                title,
                description: desc || "",
                status: "PROPOSED",
                votes: [],
                createdAt: new Date().toISOString(),
              }
              addRoadmapFeature(feature)
            }}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
          >
            <Plus className="w-4 h-4" />
            Propose New Feature
          </button>

          {roadmapFeatures.map(feature => {
            const totalVotes = feature.votes.length
            const interested = feature.votes.filter(v => v.interest === "INTERESTED").length
            const userVote = feature.votes.find(v => v.userId === currentUser.username)
            return (
              <div key={feature.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">{feature.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{feature.description}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                    feature.status === "PROPOSED" ? "bg-violet-500/10 text-violet-400" :
                    feature.status === "IN_DEVELOPMENT" ? "bg-amber-500/10 text-amber-400" :
                    "bg-emerald-500/10 text-emerald-400"
                  }`}>
                    {feature.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => castRoadmapVote(feature.id, currentUser.username, "INTERESTED")}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                        userVote?.interest === "INTERESTED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-zinc-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      Interested ({interested})
                    </button>
                    <button
                      onClick={() => castRoadmapVote(feature.id, currentUser.username, "NOT_INTERESTED")}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                        userVote?.interest === "NOT_INTERESTED" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-zinc-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <X className="w-3 h-3" />
                      Not Interested ({totalVotes - interested})
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={feature.status}
                      onChange={e => updateRoadmapFeature(feature.id, { status: e.target.value as RoadmapFeature["status"] })}
                      className="bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-1 text-[10px] font-bold text-white outline-none"
                    >
                      <option value="PROPOSED">Proposed</option>
                      <option value="IN_DEVELOPMENT">In Development</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                    <button onClick={() => deleteRoadmapFeature(feature.id)} className="p-1.5 bg-zinc-800 hover:bg-red-500/20 rounded-xl text-zinc-400 hover:text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
