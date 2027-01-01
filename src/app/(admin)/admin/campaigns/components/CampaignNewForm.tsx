"use client"

import React, { useState } from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { X } from "lucide-react"
import type { CampaignType, CampaignPriority, CampaignAudience, CampaignFrequency, ResubmissionPolicy } from "@/types"

interface CampaignNewFormProps {
  showCreate: boolean
  onClose: () => void
}

export default function CampaignNewForm({ showCreate, onClose }: CampaignNewFormProps) {
  const { addCampaign } = useApp()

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
    onClose()
  }

  if (!showCreate) return null

  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", colors.background.overlay, "backdrop-blur-sm")}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={cn("w-full max-w-lg", colors.background.card, colors.border.DEFAULT, "rounded-3xl p-6 space-y-6")}>
        <div className="flex items-center justify-between">
          <h3 className={cn(typography.body.medium, "font-black", colors.text.inverse)}>Create New Campaign</h3>
          <button onClick={onClose} className={cn(colors.text.muted, "hover:text-[var(--text-primary)]")}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1">
            <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Campaign Type</label>
            <select value={newCampaign.type} onChange={e => setNewCampaign({ ...newCampaign, type: e.target.value as CampaignType })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")}>
              <option value="FEEDBACK">Feedback Survey</option>
              <option value="TESTIMONIAL">Testimonial</option>
              <option value="ROADMAP_VOTING">Roadmap Voting</option>
              <option value="FUTURE">Future Campaign</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Title</label>
            <input type="text" value={newCampaign.title} onChange={e => setNewCampaign({ ...newCampaign, title: e.target.value })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none focus:border-sky-500")} placeholder="Nama campaign..." />
          </div>
          <div className="space-y-1">
            <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Description</label>
            <textarea value={newCampaign.description} onChange={e => setNewCampaign({ ...newCampaign, description: e.target.value })} rows={2} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none focus:border-sky-500 resize-none")} placeholder="Deskripsi campaign..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Start Date</label>
              <input type="date" value={newCampaign.startsAt} onChange={e => setNewCampaign({ ...newCampaign, startsAt: e.target.value })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")} />
            </div>
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>End Date</label>
              <input type="date" value={newCampaign.endsAt} onChange={e => setNewCampaign({ ...newCampaign, endsAt: e.target.value })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Audience</label>
              <select value={newCampaign.audience} onChange={e => setNewCampaign({ ...newCampaign, audience: e.target.value as CampaignAudience })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")}>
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
              <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Frequency</label>
              <select value={newCampaign.frequency} onChange={e => setNewCampaign({ ...newCampaign, frequency: e.target.value as CampaignFrequency })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")}>
                <option value="IMMEDIATELY">Show Immediately</option>
                <option value="AFTER_3_DAYS">After 3 Days</option>
                <option value="AFTER_7_DAYS">After 7 Days</option>
                <option value="AFTER_14_DAYS">After 14 Days</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Link (optional)</label>
            <input type="text" value={newCampaign.link} onChange={e => setNewCampaign({ ...newCampaign, link: e.target.value })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none focus:border-sky-500")} placeholder="/testimoni" />
          </div>

          <div className={cn("space-y-3 p-4 bg-[var(--background)]", colors.border.DEFAULT, radius.xl)}>
            <div className="flex items-center justify-between">
              <span className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Enable Scheduled Reminder</span>
              <button onClick={() => setNewCampaign({ ...newCampaign, reminderEnabled: !newCampaign.reminderEnabled })} className={cn("w-9 h-5 transition-colors", radius.full, newCampaign.reminderEnabled ? "bg-sky-500" : "bg-zinc-700")}>
                <div className={cn("w-3.5 h-3.5 bg-white", radius.full, shadows.sm, "transition-transform", newCampaign.reminderEnabled ? "translate-x-4.5" : "translate-x-1")} />
              </button>
            </div>
            {newCampaign.reminderEnabled && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={cn("text-[8px] font-black uppercase", colors.text.muted)}>Reminder Time 1</label>
                  <input type="time" value={newCampaign.reminderTime1} onChange={e => setNewCampaign({ ...newCampaign, reminderTime1: e.target.value })} className={cn("w-full bg-[var(--surface)]", colors.border.DEFAULT, radius.xl, "px-3 py-2 text-[10px] font-bold", colors.text.inverse, "outline-none")} />
                </div>
                <div className="space-y-1">
                  <label className={cn("text-[8px] font-black uppercase", colors.text.muted)}>Reminder Time 2</label>
                  <input type="time" value={newCampaign.reminderTime2} onChange={e => setNewCampaign({ ...newCampaign, reminderTime2: e.target.value })} className={cn("w-full bg-[var(--surface)]", colors.border.DEFAULT, radius.xl, "px-3 py-2 text-[10px] font-bold", colors.text.inverse, "outline-none")} />
                </div>
              </div>
            )}
          </div>

          {newCampaign.type === "TESTIMONIAL" && (
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase", colors.text.muted)}>Resubmission Policy</label>
              <select value={newCampaign.resubmissionPolicy} onChange={e => setNewCampaign({ ...newCampaign, resubmissionPolicy: e.target.value as ResubmissionPolicy })} className={cn("w-full bg-[var(--background)]", colors.border.DEFAULT, radius.xl, "px-3 py-2.5", typography.body.small, "font-bold", colors.text.inverse, "outline-none")}>
                <option value="DISABLED">Disable Re-Request (Default)</option>
                <option value="ALLOWED">Allow Re-Submission</option>
                <option value="FORCED">Force Re-Request</option>
              </select>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button type="submit" className={cn("flex-1 bg-sky-600 hover:bg-sky-500", colors.text.inverse, "py-2.5", radius.xl, typography.body.small, "font-bold")}>Create Campaign</button>
            <button type="button" onClick={onClose} className={cn("flex-1 bg-[var(--surface-secondary)] hover:bg-[var(--separator)]", colors.text.muted, "py-2.5", radius.xl, typography.body.small, "font-bold")}>Cancel</button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
