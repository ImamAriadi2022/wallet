"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { Plus, Trash2, X, ThumbsUp } from "lucide-react"
import { BarChart3, FileText, MessageSquareText, TrendingUp, Vote } from "lucide-react"
import type { RoadmapFeature } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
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
    <div className={cn("space-y-6")}>
      <div className={cn("flex items-center justify-between")}>
        <div>
          <h2 className={cn(typography.headline.medium, "font-black uppercase tracking-wider", colors.text.inverse)}>Feedback Center</h2>
          <p className={cn(typography.body.small, colors.text.secondary, "mt-1")}>Kelola survey, analisis feedback, dan roadmap produk.</p>
        </div>
      </div>

      <div className={cn("flex gap-1.5 overflow-x-auto no-scrollbar border-b pb-3", colors.border.light)}>
        {subTabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 transition-all whitespace-nowrap",
                radius.xl,
                typography.body.small,
                "font-bold",
                active
                  ? "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                  : cn(colors.text.secondary, "hover:text-white hover:bg-zinc-800/50")
              )}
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
        <div className={cn("space-y-6")}>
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
            className={cn("flex items-center gap-2 nx-btn-primary-solid px-4 py-2 transition-all", colors.text.inverse, radius.xl, typography.body.small, "font-bold")}
          >
            <Plus className="w-4 h-4" />
            Propose New Feature
          </button>

          {roadmapFeatures.map(feature => {
            const totalVotes = feature.votes.length
            const interested = feature.votes.filter(v => v.interest === "INTERESTED").length
            const userVote = feature.votes.find(v => v.userId === currentUser.username)
            return (
              <div key={feature.id} className={cn(colors.surface.DEFAULT, colors.border.light, radius["2xl"], "p-6 space-y-4")}>
                <div className={cn("flex items-center justify-between")}>
                  <div>
                    <h3 className={cn(typography.title.small, colors.text.inverse, "font-bold")}>{feature.title}</h3>
                    <p className={cn(typography.label.medium, colors.text.secondary, "mt-0.5")}>{feature.description}</p>
                  </div>
                  <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase", radius.badge, {
                    "bg-violet-500/10 text-violet-400": feature.status === "PROPOSED",
                    "bg-amber-500/10 text-amber-400": feature.status === "IN_DEVELOPMENT",
                    "bg-emerald-500/10 text-emerald-400": feature.status === "COMPLETED",
                  })}>
                    {feature.status}
                  </span>
                </div>
                <div className={cn("flex items-center justify-between")}>
                  <div className={cn("flex items-center gap-4")}>
                    <button
                      onClick={() => castRoadmapVote(feature.id, currentUser.username, "INTERESTED")}
                      className={cn("flex items-center gap-1 px-3 py-1.5 transition-all", radius.xl, typography.label.small, "font-bold", {
                        "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20": userVote?.interest === "INTERESTED",
                        "bg-zinc-800 text-zinc-400 hover:text-white": userVote?.interest !== "INTERESTED",
                      })}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      Interested ({interested})
                    </button>
                    <button
                      onClick={() => castRoadmapVote(feature.id, currentUser.username, "NOT_INTERESTED")}
                      className={cn("flex items-center gap-1 px-3 py-1.5 transition-all", radius.xl, typography.label.small, "font-bold", {
                        "bg-red-500/10 text-red-400 border border-red-500/20": userVote?.interest === "NOT_INTERESTED",
                        "bg-zinc-800 text-zinc-400 hover:text-white": userVote?.interest !== "NOT_INTERESTED",
                      })}
                    >
                      <X className="w-3 h-3" />
                      Not Interested ({totalVotes - interested})
                    </button>
                  </div>
                  <div className={cn("flex items-center gap-2")}>
                    <select
                      value={feature.status}
                      onChange={e => updateRoadmapFeature(feature.id, { status: e.target.value as RoadmapFeature["status"] })}
                      className={cn("px-2 py-1 outline-none", colors.background.DEFAULT, colors.border.light, radius.xl, typography.label.small, colors.text.inverse, "font-bold")}
                    >
                      <option value="PROPOSED">Proposed</option>
                      <option value="IN_DEVELOPMENT">In Development</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                    <button onClick={() => deleteRoadmapFeature(feature.id)} className={cn("p-1.5", radius.xl, "bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400")}>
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
