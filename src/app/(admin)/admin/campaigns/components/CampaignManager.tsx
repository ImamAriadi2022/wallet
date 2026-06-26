"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import {
  BarChart3, TrendingUp, Calendar, Check, Plus,
} from "lucide-react"
import CampaignActiveList from "./CampaignActiveList"
import CampaignScheduledList from "./CampaignScheduledList"
import CampaignCompletedList from "./CampaignCompletedList"
import CampaignAnalyticsTab from "./CampaignAnalyticsTab"
import CampaignNewForm from "./CampaignNewForm"

type CmTab = "active" | "scheduled" | "completed" | "analytics"

export default function CampaignManager() {
  const { campaigns, campaignAnalytics } = useApp()

  const [activeTab, setActiveTab] = useState<CmTab>("active")
  const [showCreate, setShowCreate] = useState(false)

  const now = new Date().toISOString()
  const active = campaigns.filter(c => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now)
  const scheduled = campaigns.filter(c => c.status === "SCHEDULED" || (c.status === "ACTIVE" && c.startsAt > now))
  const completed = campaigns.filter(c => c.status === "COMPLETED" || c.status === "ARCHIVED" || c.endsAt < now)

  const subTabs: { id: CmTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "active", label: "Active Campaigns", icon: TrendingUp, badge: active.length },
    { id: "scheduled", label: "Scheduled Campaigns", icon: Calendar, badge: scheduled.length },
    { id: "completed", label: "Completed Campaigns", icon: Check, badge: completed.length },
    { id: "analytics", label: "Campaign Analytics", icon: BarChart3 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-wider">Campaign Manager</h2>
          <p className="text-xs text-zinc-400 mt-1">Kelola engagement campaign, aktifkan atau jadwalkan campaign feedback, testimonial, dan voting.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all">
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-b border-zinc-800 pb-3">
        {subTabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${active ? "bg-sky-500/10 border border-sky-500/20 text-sky-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}>
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">{tab.badge}</span>}
            </button>
          )
        })}
      </div>

      {activeTab === "active" && <CampaignActiveList campaigns={active} />}
      {activeTab === "scheduled" && <CampaignScheduledList campaigns={scheduled} />}
      {activeTab === "completed" && <CampaignCompletedList campaigns={completed} />}
      {activeTab === "analytics" && <CampaignAnalyticsTab campaignAnalytics={campaignAnalytics} campaigns={campaigns} />}

      <CampaignNewForm showCreate={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}
