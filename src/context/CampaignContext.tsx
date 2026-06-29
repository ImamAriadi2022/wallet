"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type {
  SurveyCampaign, SurveyQuestion, SurveyAnswer, SurveySubmission,
  RoadmapFeature, Testimonial, TestimonialStatus, TestimonialParticipationStatus,
  UserTestimonialStatus, Campaign, CampaignType, CampaignAnalytics,
  UserCampaignInteraction, PopupDismissStatus, ReminderLog,
} from "@/types"

interface CampaignContextType {
  surveyCampaigns: SurveyCampaign[]
  surveySubmissions: SurveySubmission[]
  roadmapFeatures: RoadmapFeature[]
  testimonials: Testimonial[]
  campaigns: Campaign[]
  campaignAnalytics: CampaignAnalytics[]
  userCampaignInteractions: UserCampaignInteraction[]
  userTestimonialStatuses: UserTestimonialStatus[]
  reminderLogs: ReminderLog[]

  addSurveyCampaign: (campaign: SurveyCampaign) => Promise<void>
  updateSurveyCampaign: (campaignId: string, updates: Partial<SurveyCampaign>) => Promise<void>
  deleteSurveyCampaign: (campaignId: string) => Promise<void>
  addSurveyQuestion: (campaignId: string, question: SurveyQuestion) => Promise<void>
  updateSurveyQuestion: (campaignId: string, questionId: string, updates: Partial<SurveyQuestion>) => Promise<void>
  deleteSurveyQuestion: (campaignId: string, questionId: string) => Promise<void>
  reorderSurveyQuestions: (campaignId: string, questions: SurveyQuestion[]) => Promise<void>
  submitSurvey: (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => Promise<SurveySubmission>
  deleteSurveySubmission: (submissionId: string) => Promise<void>

  addRoadmapFeature: (feature: RoadmapFeature) => Promise<void>
  updateRoadmapFeature: (featureId: string, updates: Partial<RoadmapFeature>) => Promise<void>
  deleteRoadmapFeature: (featureId: string) => Promise<void>
  castRoadmapVote: (featureId: string, userId: string, interest: "INTERESTED" | "NOT_INTERESTED") => Promise<void>

  addTestimonial: (testimonial: Testimonial) => Promise<void>
  updateTestimonialStatus: (testimonialId: string, status: TestimonialStatus) => Promise<void>
  updateTestimonial: (testimonialId: string, updates: Partial<Testimonial>) => Promise<void>
  deleteTestimonial: (testimonialId: string) => Promise<void>
  getActiveTestimonial: (userId: string) => Testimonial | undefined
  getUserTestimonialStatus: (userId: string) => TestimonialParticipationStatus
  resubmitTestimonial: (testimonialId: string, updates: Partial<Testimonial>) => Promise<void>

  addCampaign: (campaign: Campaign) => Promise<void>
  updateCampaign: (campaignId: string, updates: Partial<Campaign>) => Promise<void>
  deleteCampaign: (campaignId: string) => Promise<void>
  logCampaignView: (campaignId: string) => void
  logCampaignStarted: (campaignId: string) => void
  logCampaignCompleted: (campaignId: string) => void
  setUserCampaignInteraction: (campaignId: string, userId: string, status: PopupDismissStatus) => void
  getActiveCampaigns: () => Campaign[]
  getNextCampaignForUser: (userId: string) => Campaign | null
  hasUserSubmittedForCampaign: (campaign: Campaign, userId: string) => boolean
  campaignTypePriority: Record<CampaignType, number>
  isUserEligibleForCampaign: (campaign: Campaign, userId: string, plan: string, goalsCount: number, tripsCount: number, aiUsed: number) => boolean

  logReminderAction: (campaignId: string, userId: string, action: ReminderLog["action"]) => Promise<void>
}

const CampaignContext = createContext<CampaignContextType | undefined>(undefined)

export function CampaignProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [surveyCampaigns, setSurveyCampaigns] = useState<SurveyCampaign[]>([])
  const [surveySubmissions, setSurveySubmissions] = useState<SurveySubmission[]>([])
  const [roadmapFeatures, setRoadmapFeatures] = useState<RoadmapFeature[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [campaignAnalytics, setCampaignAnalytics] = useState<CampaignAnalytics[]>([])
  const [userCampaignInteractions, setUserCampaignInteractions] = useState<UserCampaignInteraction[]>([])
  const [userTestimonialStatuses, setUserTestimonialStatuses] = useState<UserTestimonialStatus[]>([])
  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>([])

  // Load local-only states from localStorage on mount
  useEffect(() => {
    try {
      const analytics = localStorage.getItem("nexai_campaign_analytics")
      if (analytics) setCampaignAnalytics(JSON.parse(analytics))

      const interactions = localStorage.getItem("nexai_user_campaign_interactions")
      if (interactions) setUserCampaignInteractions(JSON.parse(interactions))

      const statuses = localStorage.getItem("nexai_user_testimonial_statuses")
      if (statuses) setUserTestimonialStatuses(JSON.parse(statuses))

      const logs = localStorage.getItem("nexai_reminder_logs")
      if (logs) setReminderLogs(JSON.parse(logs))
    } catch (e) {
      console.error("[JSON_PARSE] Failed to parse campaign local state:", { error: e, keys: ['nexai_campaign_analytics', 'nexai_user_campaign_interactions', 'nexai_user_testimonial_statuses', 'nexai_reminder_logs'] })
    }
  }, [])

  // Save local-only states to localStorage when they change
  useEffect(() => {
    if (campaignAnalytics.length > 0) {
      localStorage.setItem("nexai_campaign_analytics", JSON.stringify(campaignAnalytics))
    }
  }, [campaignAnalytics])

  useEffect(() => {
    if (userCampaignInteractions.length > 0) {
      localStorage.setItem("nexai_user_campaign_interactions", JSON.stringify(userCampaignInteractions))
    }
  }, [userCampaignInteractions])

  useEffect(() => {
    if (userTestimonialStatuses.length > 0) {
      localStorage.setItem("nexai_user_testimonial_statuses", JSON.stringify(userTestimonialStatuses))
    }
  }, [userTestimonialStatuses])

  useEffect(() => {
    if (reminderLogs.length > 0) {
      localStorage.setItem("nexai_reminder_logs", JSON.stringify(reminderLogs))
    }
  }, [reminderLogs])

  useEffect(() => {
    if (!isLoggedIn) {
      setSurveyCampaigns([])
      setRoadmapFeatures([])
      setTestimonials([])
      setCampaigns([])
      return
    }

    const loadCampaignData = async () => {
      try {
        const [surveyRes, roadmapRes, testiRes, campRes] = await Promise.all([
          apiClient.get<SurveyCampaign[]>('/api/surveys'),
          apiClient.get<RoadmapFeature[]>('/api/roadmap'),
          apiClient.get<Testimonial[]>('/api/testimonials'),
          apiClient.get<Campaign[]>('/api/campaigns')
        ])

        if (surveyRes.success && surveyRes.data) setSurveyCampaigns(surveyRes.data)
        if (roadmapRes.success && roadmapRes.data) setRoadmapFeatures(roadmapRes.data)
        if (testiRes.success && testiRes.data) setTestimonials(testiRes.data)
        if (campRes.success && campRes.data) setCampaigns(campRes.data)
      } catch (err) {
        console.error("Failed to load campaigns and testimonials:", err)
      }
    }

    loadCampaignData()
  }, [isLoggedIn])

  const campaignTypePriority: Record<CampaignType, number> = { FEEDBACK: 1, TESTIMONIAL: 2, ROADMAP_VOTING: 3, FUTURE: 4 }

  // === SURVEY CAMPAIGNS ===
  const addSurveyCampaign = useCallback(async (campaign: SurveyCampaign) => {
    const res = await apiClient.post<SurveyCampaign>('/api/surveys', campaign)
    if (res.success && res.data) setSurveyCampaigns((prev) => [...prev, res.data!])
  }, [])

  const updateSurveyCampaign = useCallback(async (campaignId: string, updates: Partial<SurveyCampaign>) => {
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}`, updates)
    if (res.success && res.data) setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const deleteSurveyCampaign = useCallback(async (campaignId: string) => {
    const res = await apiClient.delete(`/api/surveys/${campaignId}`)
    if (res.success) setSurveyCampaigns((prev) => prev.filter((c) => c.id !== campaignId))
  }, [])

  const addSurveyQuestion = useCallback(async (campaignId: string, question: SurveyQuestion) => {
    const res = await apiClient.post<SurveyCampaign>(`/api/surveys/${campaignId}/questions`, question)
    if (res.success && res.data) setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const updateSurveyQuestion = useCallback(async (campaignId: string, questionId: string, updates: Partial<SurveyQuestion>) => {
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}/questions/${questionId}`, updates)
    if (res.success && res.data) setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const deleteSurveyQuestion = useCallback(async (campaignId: string, questionId: string) => {
    const res = await apiClient.delete<SurveyCampaign>(`/api/surveys/${campaignId}/questions/${questionId}`)
    if (res.success && res.data) setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const reorderSurveyQuestions = useCallback(async (campaignId: string, questions: SurveyQuestion[]) => {
    const ordered = questions.map((q, i) => ({ ...q, order: i + 1 }))
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}/reorder`, { questions: ordered })
    if (res.success && res.data) setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const submitSurvey = useCallback(async (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => {
    const payload = { userId, userName, answers, appVersion: "3.2.0" }
    const res = await apiClient.post<SurveySubmission>(`/api/surveys/${campaignId}/respond`, payload)
    if (res.success && res.data) {
      setSurveySubmissions((prev) => [...prev, res.data!])
      return res.data
    }
    const newSubmission: SurveySubmission = { id: `sub-${Date.now()}`, campaignId, userId, userName, answers, submittedAt: new Date().toISOString(), appVersion: "3.2.0" }
    setSurveySubmissions((prev) => [...prev, newSubmission])
    return newSubmission
  }, [])

  const deleteSurveySubmission = useCallback(async (submissionId: string) => {
    const res = await apiClient.delete(`/api/surveys/submissions/${submissionId}`)
    if (res.success) setSurveySubmissions((prev) => prev.filter((s) => s.id !== submissionId))
  }, [])

  // === ROADMAP ===
  const addRoadmapFeature = useCallback(async (feature: RoadmapFeature) => {
    const res = await apiClient.post<RoadmapFeature>('/api/roadmap', feature)
    if (res.success && res.data) setRoadmapFeatures((prev) => [...prev, res.data!])
  }, [])

  const updateRoadmapFeature = useCallback(async (featureId: string, updates: Partial<RoadmapFeature>) => {
    const res = await apiClient.put<RoadmapFeature>(`/api/roadmap/${featureId}`, updates)
    if (res.success && res.data) setRoadmapFeatures((prev) => prev.map((f) => (f.id === featureId ? res.data! : f)))
  }, [])

  const deleteRoadmapFeature = useCallback(async (featureId: string) => {
    const res = await apiClient.delete(`/api/roadmap/${featureId}`)
    if (res.success) setRoadmapFeatures((prev) => prev.filter((f) => f.id !== featureId))
  }, [])

  const castRoadmapVote = useCallback(async (featureId: string, userId: string, interest: "INTERESTED" | "NOT_INTERESTED") => {
    const res = await apiClient.post<RoadmapFeature>(`/api/roadmap/${featureId}/vote`, { userId, interest })
    if (res.success && res.data) setRoadmapFeatures((prev) => prev.map((f) => (f.id === featureId ? res.data! : f)))
  }, [])

  // === TESTIMONIALS ===
  const addTestimonial = useCallback(async (testimonial: Testimonial) => {
    const res = await apiClient.post<Testimonial>('/api/testimonials', testimonial)
    if (res.success && res.data) {
      setTestimonials((prev) => [...prev, res.data!])
      setUserTestimonialStatuses((prev) => {
        const existing = prev.find((s) => s.userId === testimonial.userId)
        const newStatus = { userId: testimonial.userId, testimonialId: res.data!.id, status: "SUBMITTED" as TestimonialParticipationStatus, updatedAt: new Date().toISOString() }
        if (existing) return prev.map((s) => s.userId === testimonial.userId ? newStatus : s)
        return [...prev, newStatus]
      })
    }
  }, [])

  const getUserTestimonialStatus = useCallback((userId: string): TestimonialParticipationStatus => {
    const recorded = userTestimonialStatuses.find((s) => s.userId === userId)
    if (recorded) return recorded.status
    const hasTestimonial = testimonials.some((t) => t.userId === userId && t.status !== "ARCHIVED")
    return hasTestimonial ? "SUBMITTED" : "NEVER_SUBMITTED"
  }, [userTestimonialStatuses, testimonials])

  const updateTestimonialStatus = useCallback(async (testimonialId: string, status: TestimonialStatus) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}/status`, { status })
    if (res.success && res.data) setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
    setUserTestimonialStatuses((prev) =>
      prev.map((s) => {
        if (s.testimonialId !== testimonialId) return s
        let mapped: TestimonialParticipationStatus
        if (status === "REJECTED") mapped = "REJECTED"
        else if (status === "PUBLISHED") mapped = "PUBLISHED"
        else if (status === "ARCHIVED") mapped = "ARCHIVED"
        else mapped = "SUBMITTED"
        return { ...s, status: mapped, updatedAt: new Date().toISOString() }
      })
    )
  }, [])

  const updateTestimonial = useCallback(async (testimonialId: string, updates: Partial<Testimonial>) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}`, updates)
    if (res.success && res.data) setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
  }, [])

  const deleteTestimonial = useCallback(async (testimonialId: string) => {
    const res = await apiClient.delete(`/api/testimonials/${testimonialId}`)
    if (res.success) setTestimonials((prev) => prev.filter((t) => t.id !== testimonialId))
    setUserTestimonialStatuses((prev) => prev.filter((s) => s.testimonialId !== testimonialId))
  }, [])

  const getActiveTestimonial = useCallback((userId: string): Testimonial | undefined => {
    return testimonials.find((t) => t.userId === userId && t.status !== "ARCHIVED")
  }, [testimonials])

  const resubmitTestimonial = useCallback(async (testimonialId: string, updates: Partial<Testimonial>) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}`, { ...updates, status: "SUBMITTED" })
    if (res.success && res.data) setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
    setUserTestimonialStatuses((prev) => prev.map((s) => s.testimonialId === testimonialId ? { ...s, status: "SUBMITTED", updatedAt: new Date().toISOString() } : s))
  }, [])

  // === CAMPAIGNS ===
  const addCampaign = useCallback(async (campaign: Campaign) => {
    const res = await apiClient.post<Campaign>('/api/campaigns', campaign)
    if (res.success && res.data) {
      setCampaigns((prev) => [...prev, res.data!])
      setCampaignAnalytics((prev) => [...prev, { campaignId: res.data!.id, views: 0, started: 0, completed: 0, remindLater: 0, dismissed: 0, reminderSent: 0, reminderViewed: 0, reminderClicked: 0 }])
    }
  }, [])

  const updateCampaign = useCallback(async (campaignId: string, updates: Partial<Campaign>) => {
    const res = await apiClient.put<Campaign>(`/api/campaigns/${campaignId}`, updates)
    if (res.success && res.data) setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
  }, [])

  const deleteCampaign = useCallback(async (campaignId: string) => {
    await apiClient.delete(`/api/campaigns/${campaignId}`)
    setCampaigns((prev) => prev.filter((c) => c.id !== campaignId))
    setCampaignAnalytics((prev) => prev.filter((a) => a.campaignId !== campaignId))
  }, [])

  const logCampaignView = useCallback((campaignId: string) => {
    setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, views: a.views + 1 } : a))
  }, [])

  const logCampaignStarted = useCallback((campaignId: string) => {
    setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, started: a.started + 1 } : a))
  }, [])

  const logCampaignCompleted = useCallback((campaignId: string) => {
    setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, completed: a.completed + 1 } : a))
  }, [])

  const setUserCampaignInteraction = useCallback((campaignId: string, userId: string, status: PopupDismissStatus) => {
    setUserCampaignInteractions((prev) => {
      const existing = prev.find((i) => i.campaignId === campaignId && i.userId === userId)
      const now = new Date().toISOString()
      if (existing) {
        return prev.map((i) =>
          i.campaignId === campaignId && i.userId === userId
            ? { ...i, status, ...(status === "REMIND_LATER" ? { remindedAt: now } : {}), ...(status === "COMPLETED" ? { completedAt: now } : {}), ...(status === "DISMISSED" ? { dismissedAt: now } : {}) }
            : i
        )
      }
      return [...prev, { campaignId, userId, status, ...(status === "REMIND_LATER" ? { remindedAt: now } : {}), ...(status === "COMPLETED" ? { completedAt: now } : {}), ...(status === "DISMISSED" ? { dismissedAt: now } : {}) }]
    })
    if (status === "REMIND_LATER") {
      setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, remindLater: a.remindLater + 1 } : a))
    }
    if (status === "DISMISSED") {
      setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, dismissed: a.dismissed + 1 } : a))
    }
  }, [])

  const getActiveCampaigns = useCallback((): Campaign[] => {
    const now = new Date().toISOString()
    return campaigns.filter((c) => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now)
  }, [campaigns])

  const isUserEligibleForCampaign = useCallback((campaign: Campaign, userId: string, plan: string, goalsCount: number, tripsCount: number, aiUsed: number): boolean => {
    switch (campaign.audience) {
      case "ALL_USERS": return true
      case "NEW_USERS": return true
      case "ACTIVE_USERS": return true
      case "FREE_USERS": return plan === "Free"
      case "PRO_USERS": return plan === "Pro" || plan === "AI Premium"
      case "USERS_WITH_GOALS": return goalsCount > 0
      case "USERS_WITH_TRAVEL": return tripsCount > 0
      case "USERS_WITH_AI_USAGE": return aiUsed > 0
      case "USERS_WITHOUT_TESTIMONIAL": return getUserTestimonialStatus(userId) === "NEVER_SUBMITTED"
      default: return true
    }
  }, [getUserTestimonialStatus])

  const hasUserSubmittedForCampaign = useCallback((campaign: Campaign, userId: string): boolean => {
    if (campaign.type === "FEEDBACK") return surveySubmissions.some((s) => s.userId === userId)
    if (campaign.type === "TESTIMONIAL") return getUserTestimonialStatus(userId) !== "NEVER_SUBMITTED"
    if (campaign.type === "ROADMAP_VOTING") return roadmapFeatures.some((f) => f.votes.some((v) => v.userId === userId))
    return false
  }, [surveySubmissions, getUserTestimonialStatus, roadmapFeatures])

  const getNextCampaignForUser = useCallback((userId: string): Campaign | null => {
    const active = getActiveCampaigns().sort((a, b) => a.priority - b.priority)
    for (const campaign of active) {
      if (hasUserSubmittedForCampaign(campaign, userId)) continue
      const interaction = userCampaignInteractions.find((i) => i.campaignId === campaign.id && i.userId === userId)
      if (!interaction) return campaign
      if (interaction.status === "COMPLETED") continue
      if (interaction.status === "REMIND_LATER" && interaction.remindedAt) {
        const remindedDate = new Date(interaction.remindedAt)
        const daysToWait = campaign.frequency === "AFTER_3_DAYS" ? 3 : campaign.frequency === "AFTER_7_DAYS" ? 7 : campaign.frequency === "AFTER_14_DAYS" ? 14 : campaign.customDays || 3
        const nextShow = new Date(remindedDate)
        nextShow.setDate(nextShow.getDate() + daysToWait)
        if (new Date() >= nextShow) return campaign
      }
      if (interaction.status === "DISMISSED") {
        const daysToWait = campaign.frequency === "AFTER_3_DAYS" ? 3 : campaign.frequency === "AFTER_7_DAYS" ? 7 : campaign.frequency === "AFTER_14_DAYS" ? 14 : campaign.customDays || 3
        if (interaction.dismissedAt) {
          const dismissedDate = new Date(interaction.dismissedAt)
          const nextShow = new Date(dismissedDate)
          nextShow.setDate(nextShow.getDate() + daysToWait)
          if (new Date() >= nextShow) return campaign
        }
      }
    }
    return null
  }, [getActiveCampaigns, hasUserSubmittedForCampaign, userCampaignInteractions])

  const logReminderAction = useCallback(async (campaignId: string, userId: string, action: ReminderLog["action"]) => {
    await apiClient.post(`/api/reminders/${campaignId}/dismiss`, { userId, action })
    const log: ReminderLog = { id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, campaignId, userId, action, timestamp: new Date().toISOString() }
    setReminderLogs((prev) => [...prev, log])
    if (action === "SENT") setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderSent: a.reminderSent + 1 } : a))
    else if (action === "VIEWED") setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderViewed: a.reminderViewed + 1 } : a))
    else if (action === "CLICKED") setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderClicked: a.reminderClicked + 1 } : a))
  }, [])

  return (
    <CampaignContext.Provider
      value={{
        surveyCampaigns, surveySubmissions, roadmapFeatures,
        testimonials, campaigns, campaignAnalytics,
        userCampaignInteractions, userTestimonialStatuses, reminderLogs,
        addSurveyCampaign, updateSurveyCampaign, deleteSurveyCampaign,
        addSurveyQuestion, updateSurveyQuestion, deleteSurveyQuestion,
        reorderSurveyQuestions, submitSurvey, deleteSurveySubmission,
        addRoadmapFeature, updateRoadmapFeature, deleteRoadmapFeature, castRoadmapVote,
        addTestimonial, updateTestimonialStatus, updateTestimonial,
        deleteTestimonial, getActiveTestimonial, getUserTestimonialStatus, resubmitTestimonial,
        addCampaign, updateCampaign, deleteCampaign,
        logCampaignView, logCampaignStarted, logCampaignCompleted,
        setUserCampaignInteraction, getActiveCampaigns, getNextCampaignForUser,
        hasUserSubmittedForCampaign, campaignTypePriority, isUserEligibleForCampaign,
        logReminderAction,
      }}
    >
      {children}
    </CampaignContext.Provider>
  )
}

export function useCampaign() {
  const ctx = useContext(CampaignContext)
  if (!ctx) throw new Error("useCampaign must be used within CampaignProvider")
  return ctx
}
