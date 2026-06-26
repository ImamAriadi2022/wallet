"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/context/AppContext"
import CampaignTabs from "./components/CampaignTabs"
import CampaignCard from "./components/CampaignCard"
import CampaignEmptyState from "./components/CampaignEmptyState"

type Tab = "active" | "snoozed" | "completed"

export default function CampaignsView() {
  const { currentUser, campaigns, userCampaignInteractions, hasUserSubmittedForCampaign } = useApp()
  const [tab, setTab] = useState<Tab>("active")

  const now = new Date().toISOString()
  const userInteractions = userCampaignInteractions.filter(i => i.userId === currentUser.username)

  const activeCampaigns = useMemo(
    () => campaigns.filter(c => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now),
    [campaigns, now]
  )
  const snoozedCampaigns = useMemo(
    () => campaigns.filter(c => userInteractions.some(i => i.campaignId === c.id && i.status === "REMIND_LATER")),
    [campaigns, userInteractions]
  )
  const completedCampaigns = useMemo(
    () => campaigns.filter(c =>
      userInteractions.some(i => i.campaignId === c.id && i.status === "COMPLETED") ||
      hasUserSubmittedForCampaign(c, currentUser.username)
    ),
    [campaigns, userInteractions, currentUser.username, hasUserSubmittedForCampaign]
  )

  const badges = {
    active: activeCampaigns.length,
    snoozed: snoozedCampaigns.length,
    completed: completedCampaigns.length,
  }

  const renderCampaigns = (list: typeof campaigns, showAction = true) => {
    if (list.length === 0) {
      const messages: Record<string, string> = {
        active: "Tidak ada campaign aktif saat ini.",
        snoozed: "Belum ada campaign yang ditunda.",
        completed: "Belum ada campaign yang selesai.",
      }
      return <CampaignEmptyState message={messages[tab] || ""} />
    }
    return list.map((c) => (
      <CampaignCard
        key={c.id}
        campaign={c}
        submitted={hasUserSubmittedForCampaign(c, currentUser.username)}
        showAction={showAction}
      />
    ))
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <CampaignTabs activeTab={tab} badges={badges} onChange={setTab} />

      <div className="space-y-4">
        {tab === "active" && renderCampaigns(activeCampaigns)}
        {tab === "snoozed" && renderCampaigns(snoozedCampaigns)}
        {tab === "completed" && renderCampaigns(completedCampaigns, false)}
      </div>
    </div>
  )
}
