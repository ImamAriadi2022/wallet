"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { Plus, Trash2, X, ThumbsUp } from "lucide-react"
import { BarChart3, FileText, MessageSquareText, TrendingUp, Vote } from "lucide-react"
import type { RoadmapFeature } from "@/types"
import FeedbackOverview from "./FeedbackOverview"
import FeedbackSurveys from "./FeedbackSurveys"
import FeedbackResponses from "./FeedbackResponses"
import FeedbackAnalytics from "./FeedbackAnalytics"

type FbTab = "overview" | "surveys" | "responses" | "analytics" | "roadmap"

export default function FeedbackCenter() {
  const {
    roadmapFeatures,
    addRoadmapFeature, updateRoadmapFeature, deleteRoadmapFeature,
    castRoadmapVote, currentUser,
  } = useApp()

  const [activeTab, setActiveTab] = useState<FbTab>("overview")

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

      {activeTab === "overview" && <FeedbackOverview />}
      {activeTab === "surveys" && <FeedbackSurveys />}
      {activeTab === "responses" && <FeedbackResponses />}
      {activeTab === "analytics" && <FeedbackAnalytics />}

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
            className="flex items-center gap-2 nx-btn-primary-solid text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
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
