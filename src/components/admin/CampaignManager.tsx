"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import {
  BarChart3, TrendingUp, Target, MessageSquareQuote, Vote, Sparkles,
  Plus, Trash2, Check, X, Eye, EyeOff, Users, Calendar, Clock,
} from "lucide-react"
import type { Campaign, CampaignType, CampaignStatus, CampaignPriority, CampaignAudience, CampaignFrequency, ResubmissionPolicy } from "@/types"

type CmTab = "active" | "scheduled" | "completed" | "analytics"

const campaignTypeIcons: Record<CampaignType, React.ElementType> = {
  FEEDBACK: BarChart3,
  TESTIMONIAL: MessageSquareQuote,
  ROADMAP_VOTING: Vote,
  FUTURE: Sparkles,
}

const campaignTypeColors: Record<CampaignType, string> = {
  FEEDBACK: "text-blue-400 bg-blue-500/10",
  TESTIMONIAL: "text-amber-400 bg-amber-500/10",
  ROADMAP_VOTING: "text-violet-400 bg-violet-500/10",
  FUTURE: "text-emerald-400 bg-emerald-500/10",
}

export default function CampaignManager() {
  const {
    campaigns, campaignAnalytics, addCampaign, updateCampaign, deleteCampaign,
    getActiveCampaigns
  } = useApp()

  const [activeTab, setActiveTab] = useState<CmTab>("active")
  const [showCreate, setShowCreate] = useState(false)

  const [newCampaign, setNewCampaign] = useState({
    type: "FEEDBACK" as CampaignType,
    title: "",
    description: "",
    audience: "ALL_USERS" as CampaignAudience,
    frequency: "AFTER_3_DAYS" as CampaignFrequency,
    startsAt: "",
    endsAt: "",
    link: "",
    resubmissionPolicy: "DISABLED" as ResubmissionPolicy,
    reminderEnabled: false,
    reminderTime1: "12:00",
    reminderTime2: "21:00",
  })

  const now = new Date().toISOString()
  const active = campaigns.filter(c => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now)
  const scheduled = campaigns.filter(c => c.status === "SCHEDULED" || (c.status === "ACTIVE" && c.startsAt > now))
  const completed = campaigns.filter(c => c.status === "COMPLETED" || c.status === "ARCHIVED" || c.endsAt < now)

  const totalViews = campaignAnalytics.reduce((s, a) => s + a.views, 0)
  const totalStarted = campaignAnalytics.reduce((s, a) => s + a.started, 0)
  const totalCompleted = campaignAnalytics.reduce((s, a) => s + a.completed, 0)
  const totalReminderSent = campaignAnalytics.reduce((s, a) => s + a.reminderSent, 0)
  const totalReminderViewed = campaignAnalytics.reduce((s, a) => s + a.reminderViewed, 0)
  const totalReminderClicked = campaignAnalytics.reduce((s, a) => s + a.reminderClicked, 0)

  const subTabs: { id: CmTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "active", label: "Active Campaigns", icon: TrendingUp, badge: active.length },
    { id: "scheduled", label: "Scheduled Campaigns", icon: Calendar, badge: scheduled.length },
    { id: "completed", label: "Completed Campaigns", icon: Check, badge: completed.length },
    { id: "analytics", label: "Campaign Analytics", icon: BarChart3 },
  ]

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCampaign.title.trim() || !newCampaign.startsAt || !newCampaign.endsAt) return
    const priority: Record<CampaignType, CampaignPriority> = { FEEDBACK: 1, TESTIMONIAL: 2, ROADMAP_VOTING: 3, FUTURE: 4 }
    addCampaign({
      id: `camp-${Date.now()}`,
      type: newCampaign.type,
      title: newCampaign.title,
      description: newCampaign.description || `Campaign ${newCampaign.type.toLowerCase()}.`,
      status: "ACTIVE",
      priority: priority[newCampaign.type],
      audience: newCampaign.audience,
      frequency: newCampaign.frequency,
      startsAt: new Date(newCampaign.startsAt).toISOString(),
      endsAt: new Date(newCampaign.endsAt).toISOString(),
      link: newCampaign.link || (newCampaign.type === "FEEDBACK" ? "/pengaturan?tab=feedback" : newCampaign.type === "TESTIMONIAL" ? "/testimoni" : newCampaign.type === "ROADMAP_VOTING" ? "/pengaturan?tab=feedback" : "/"),
      resubmissionPolicy: newCampaign.type === "TESTIMONIAL" ? newCampaign.resubmissionPolicy : undefined,
      reminderEnabled: newCampaign.reminderEnabled,
      reminderTime1: newCampaign.reminderTime1,
      reminderTime2: newCampaign.reminderTime2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    setNewCampaign({ type: "FEEDBACK", title: "", description: "", audience: "ALL_USERS", frequency: "AFTER_3_DAYS", startsAt: "", endsAt: "", link: "", resubmissionPolicy: "DISABLED", reminderEnabled: false, reminderTime1: "12:00", reminderTime2: "21:00" })
    setShowCreate(false)
  }

  const renderCampaignCard = (c: Campaign) => {
    const Icon = campaignTypeIcons[c.type]
    const typeColor = campaignTypeColors[c.type]
    const analytics = campaignAnalytics.find(a => a.campaignId === c.id)
    return (
      <div key={c.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{c.title}</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">{c.description}</p>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
            c.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" :
            c.status === "SCHEDULED" ? "bg-amber-500/10 text-amber-400" :
            c.status === "COMPLETED" ? "bg-blue-500/10 text-blue-400" :
            "bg-zinc-800 text-zinc-500"
          }`}>{c.status}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 uppercase font-bold">{c.type}</span>
          <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">{c.audience.replace(/_/g, " ")}</span>
          <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">Priority {c.priority}</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-zinc-500">
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {c.startsAt.slice(0, 10)}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {c.frequency.replace(/_/g, " ")}</span>
          {analytics && (
            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {analytics.views} views</span>
          )}
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
          {c.status === "ACTIVE" && (
            <button onClick={() => updateCampaign(c.id, { status: "COMPLETED" })} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-xl text-[10px] font-bold"><Check className="w-3 h-3" /> Complete</button>
          )}
          {c.status === "SCHEDULED" && (
            <button onClick={() => updateCampaign(c.id, { status: "ACTIVE" })} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-bold"><Eye className="w-3 h-3" /> Activate</button>
          )}
          {(c.status === "COMPLETED" || c.status === "ARCHIVED") && (
            <button onClick={() => updateCampaign(c.id, { status: "ACTIVE" })} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-bold"><Eye className="w-3 h-3" /> Reactivate</button>
          )}
          <button onClick={() => updateCampaign(c.id, { status: c.status === "ARCHIVED" ? "COMPLETED" : "ARCHIVED" })} className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-xl text-[10px] font-bold"><EyeOff className="w-3 h-3" /> {c.status === "ARCHIVED" ? "Unarchive" : "Archive"}</button>
          <button onClick={() => deleteCampaign(c.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-[10px] font-bold"><Trash2 className="w-3 h-3" /> Delete</button>
        </div>
      </div>
    )
  }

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

      {activeTab === "active" && (
        <div className="space-y-4">
          {active.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Tidak ada campaign aktif saat ini.</p></div>
          ) : active.map(renderCampaignCard)}
        </div>
      )}

      {activeTab === "scheduled" && (
        <div className="space-y-4">
          {scheduled.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Tidak ada campaign terjadwal.</p></div>
          ) : scheduled.map(renderCampaignCard)}
        </div>
      )}

      {activeTab === "completed" && (
        <div className="space-y-4">
          {completed.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Belum ada campaign selesai.</p></div>
          ) : completed.map(renderCampaignCard)}
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <Eye className="w-5 h-5 text-sky-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Total Views</span><h3 className="text-2xl font-black text-white mt-1">{totalViews}</h3></div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <Target className="w-5 h-5 text-emerald-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Total Started</span><h3 className="text-2xl font-black text-white mt-1">{totalStarted}</h3></div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <TrendingUp className="w-5 h-5 text-violet-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Total Completed</span><h3 className="text-2xl font-black text-white mt-1">{totalCompleted}</h3></div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <Clock className="w-5 h-5 text-amber-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Reminder Sent</span><h3 className="text-2xl font-black text-white mt-1">{totalReminderSent}</h3></div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <Eye className="w-5 h-5 text-sky-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Reminder Viewed</span><h3 className="text-2xl font-black text-white mt-1">{totalReminderViewed}</h3></div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <Target className="w-5 h-5 text-emerald-400" />
              <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Reminder Clicked</span><h3 className="text-2xl font-black text-white mt-1">{totalReminderClicked}</h3></div>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Per-Campaign Analytics</h3>
            <div className="space-y-4">
              {campaignAnalytics.map((a) => {
                const campaign = campaigns.find(c => c.id === a.campaignId)
                if (!campaign) return null
                const Icon = campaignTypeIcons[campaign.type]
                const compRate = a.views > 0 ? Math.round((a.completed / a.views) * 100) : 0
                return (
                  <div key={a.campaignId} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-zinc-400" />
                      <span className="text-xs font-bold text-white">{campaign.title}</span>
                      <span className="text-[9px] text-zinc-500">{compRate}% completion</span>
                    </div>
                    <div className="grid grid-cols-4 gap-3 text-center">
                      <div><span className="text-[9px] text-zinc-500 block">Viewed</span><span className="text-sm font-black text-white">{a.views}</span></div>
                      <div><span className="text-[9px] text-zinc-500 block">Started</span><span className="text-sm font-black text-white">{a.started}</span></div>
                      <div><span className="text-[9px] text-zinc-500 block">Completed</span><span className="text-sm font-black text-white">{a.completed}</span></div>
                      <div><span className="text-[9px] text-zinc-500 block">Dismissed</span><span className="text-sm font-black text-white">{a.dismissed}</span></div>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${compRate}%` }} />
                    </div>
                    <div className="flex justify-between text-[9px] text-zinc-500">
                      <span>Remind Later: {a.remindLater}</span>
                      <span>Dismiss: {a.dismissed}</span>
                    </div>
                    <div className="pt-2 border-t border-zinc-800 grid grid-cols-3 gap-2 text-center">
                      <div><span className="text-[8px] text-zinc-500 block">Reminder Sent</span><span className="text-xs font-black text-amber-400">{a.reminderSent}</span></div>
                      <div><span className="text-[8px] text-zinc-500 block">Viewed</span><span className="text-xs font-black text-sky-400">{a.reminderViewed}</span></div>
                      <div><span className="text-[8px] text-zinc-500 block">Clicked</span><span className="text-xs font-black text-emerald-400">{a.reminderClicked}</span></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">Create New Campaign</h3>
              <button onClick={() => setShowCreate(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-500">Campaign Type</label>
                <select value={newCampaign.type} onChange={e => setNewCampaign({ ...newCampaign, type: e.target.value as CampaignType })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none">
                  <option value="FEEDBACK">Feedback Survey</option>
                  <option value="TESTIMONIAL">Testimonial</option>
                  <option value="ROADMAP_VOTING">Roadmap Voting</option>
                  <option value="FUTURE">Future Campaign</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-500">Title</label>
                <input type="text" value={newCampaign.title} onChange={e => setNewCampaign({ ...newCampaign, title: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-sky-500" placeholder="Nama campaign..." />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-500">Description</label>
                <textarea value={newCampaign.description} onChange={e => setNewCampaign({ ...newCampaign, description: e.target.value })} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-sky-500 resize-none" placeholder="Deskripsi campaign..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Start Date</label>
                  <input type="date" value={newCampaign.startsAt} onChange={e => setNewCampaign({ ...newCampaign, startsAt: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">End Date</label>
                  <input type="date" value={newCampaign.endsAt} onChange={e => setNewCampaign({ ...newCampaign, endsAt: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Audience</label>
                  <select value={newCampaign.audience} onChange={e => setNewCampaign({ ...newCampaign, audience: e.target.value as CampaignAudience })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none">
                    <option value="ALL_USERS">All Users</option>
                    <option value="NEW_USERS">New Users</option>
                    <option value="ACTIVE_USERS">Active Users</option>
                    <option value="FREE_USERS">Free Users</option>
                    <option value="PRO_USERS">Pro Users</option>
                    <option value="USERS_WITH_GOALS">Users With Goals</option>
                    <option value="USERS_WITH_TRAVEL">Users With Travel Records</option>
                    <option value="USERS_WITH_AI_USAGE">Users With AI Usage</option>
                    <option value="USERS_WITHOUT_TESTIMONIAL">Only Users Without Testimonial</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Frequency</label>
                  <select value={newCampaign.frequency} onChange={e => setNewCampaign({ ...newCampaign, frequency: e.target.value as CampaignFrequency })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none">
                    <option value="IMMEDIATELY">Show Immediately</option>
                    <option value="AFTER_3_DAYS">After 3 Days</option>
                    <option value="AFTER_7_DAYS">After 7 Days</option>
                    <option value="AFTER_14_DAYS">After 14 Days</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-500">Link (optional)</label>
                <input type="text" value={newCampaign.link} onChange={e => setNewCampaign({ ...newCampaign, link: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-sky-500" placeholder="/testimoni" />
              </div>

              <div className="space-y-3 p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-zinc-500">Enable Scheduled Reminder</span>
                  <button onClick={() => setNewCampaign({ ...newCampaign, reminderEnabled: !newCampaign.reminderEnabled })} className={`w-9 h-5 rounded-full transition-colors ${newCampaign.reminderEnabled ? "bg-sky-500" : "bg-zinc-700"}`}>
                    <div className={`w-3.5 h-3.5 bg-white rounded-full shadow transition-transform ${newCampaign.reminderEnabled ? "translate-x-4.5" : "translate-x-1"}`} />
                  </button>
                </div>
                {newCampaign.reminderEnabled && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase text-zinc-500">Reminder Time 1</label>
                      <input type="time" value={newCampaign.reminderTime1} onChange={e => setNewCampaign({ ...newCampaign, reminderTime1: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-bold text-white outline-none" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase text-zinc-500">Reminder Time 2</label>
                      <input type="time" value={newCampaign.reminderTime2} onChange={e => setNewCampaign({ ...newCampaign, reminderTime2: e.target.value })} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-bold text-white outline-none" />
                    </div>
                  </div>
                )}
              </div>

              {newCampaign.type === "TESTIMONIAL" && (
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-zinc-500">Resubmission Policy</label>
                  <select value={newCampaign.resubmissionPolicy} onChange={e => setNewCampaign({ ...newCampaign, resubmissionPolicy: e.target.value as ResubmissionPolicy })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none">
                    <option value="DISABLED">Disable Re-Request (Default)</option>
                    <option value="ALLOWED">Allow Re-Submission</option>
                    <option value="FORCED">Force Re-Request</option>
                  </select>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-sky-600 hover:bg-sky-500 text-white py-2.5 rounded-xl text-xs font-bold">Create Campaign</button>
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 py-2.5 rounded-xl text-xs font-bold">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
