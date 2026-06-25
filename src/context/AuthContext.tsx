"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { storageService } from "@/lib/storageService"
import { apiClient } from "@/lib/api-client"
import type {
  UserProfile,
  FeatureFlags,
  AIConsents,
  TrustedDevice,
  LoginHistoryEntry,
  ActiveSession,
  AIAccessHistoryEntry,
  ActivityLog,
} from "@/types"

interface AuthContextType {
  isAuthReady: boolean
  isLoggedIn: boolean
  isUnlocked: boolean
  hasLocalUnlockSetup: boolean
  customPin: string
  currentUser: UserProfile
  featureFlags: FeatureFlags
  aiConsents: AIConsents
  trustedDevices: TrustedDevice[]
  loginHistory: LoginHistoryEntry[]
  activeSessions: ActiveSession[]
  aiAccessHistory: AIAccessHistoryEntry[]

  setCustomPin: (pin: string) => void
  login: (role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => void
  loginUser: (email: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  registerUser: (email: string, username: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  logout: () => Promise<void>
  lockScreen: () => void
  unlockScreen: () => void
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string; data?: any }>
  updateSettings: (data: any) => Promise<{ success: boolean; error?: string; data?: any }>
  updatePrivacy: (data: any) => Promise<{ success: boolean; error?: string; data?: any }>
  setFeatureFlag: (flag: keyof FeatureFlags, val: boolean) => void
  setAIConsent: (consent: keyof AIConsents, val: boolean) => void
  addActivityLog: (log: ActivityLog) => void
  activities: ActivityLog[]
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthReady, setIsAuthReady] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [hasLocalUnlockSetup, setHasLocalUnlockSetup] = useState(false)
  const [customPin, setCustomPinState] = useState("")
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    name: "Imam Ariadi",
    email: "imam@example.com",
    username: "imam_ariadi",
    bio: "Tech Enthusiast & Software Engineer.",
    avatar: "IA",
    plan: "Pro",
  })
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>({
    ENABLE_BILLING: true,
    ENABLE_PAYMENT_GATEWAY: true,
    ENABLE_PREMIUM_FEATURES: true,
    ENABLE_TEAMS: true,
    ENABLE_AI_PREMIUM: true,
  })
  const [aiConsents, setAiConsents] = useState<AIConsents>({
    analyzeData: true,
    analyzeFinance: true,
    analyzeGoals: true,
    analyzeTasks: true,
    analyzeWishlist: true,
  })
  const [trustedDevices] = useState<TrustedDevice[]>([
    { id: "dev-1", deviceName: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", lastActive: "Aktif Sekarang", isCurrent: true },
    { id: "dev-2", deviceName: "iPhone 15 Pro (App)", location: "Jakarta, Indonesia", lastActive: "2 jam yang lalu", isCurrent: false },
  ])
  const [loginHistory] = useState<LoginHistoryEntry[]>([
    { id: "log-1", timestamp: "2026-06-21 08:30:15", ipAddress: "192.168.1.50", location: "Bandar Lampung", device: "Chrome / Windows", status: "Success" },
    { id: "log-2", timestamp: "2026-06-20 19:45:12", ipAddress: "114.124.180.20", location: "Jakarta", device: "Safari / iOS", status: "Success" },
  ])
  const [activeSessions] = useState<ActiveSession[]>([
    { id: "sess-1", device: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", ipAddress: "192.168.1.50", startedAt: "2026-06-21 08:30" },
    { id: "sess-2", device: "iPhone 15 Pro", location: "Jakarta, Indonesia", ipAddress: "114.124.180.20", startedAt: "2026-06-21 09:15" },
  ])
  const [aiAccessHistory] = useState<AIAccessHistoryEntry[]>([
    { id: "ai-1", timestamp: "2026-06-21 10:45", action: "Financial Goal Analysis", accessedData: ["Goals", "Financial Records"] },
    { id: "ai-2", timestamp: "2026-06-20 14:20", action: "Task Breakdown generation", accessedData: ["Tasks", "Projects"] },
  ])
  const [activities, setActivities] = useState<ActivityLog[]>([])

  const addActivityLog = useCallback((log: ActivityLog) => {
    setActivities((prev) => [log, ...prev])
  }, [])

  const setCustomPin = useCallback((pin: string) => {
    setCustomPinState(pin)
    storageService.setItem("nexai_custom_pin", pin)
    storageService.setItem("nexai_local_unlock_ready", "true")
    setHasLocalUnlockSetup(true)
  }, [])

  const login = useCallback((role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => {
    setIsLoggedIn(true)
    setIsUnlocked(true)
    if (userDetails) {
      let planVal: "Free" | "Pro" | "Team" | "AI Premium" = "Free"
      if (userDetails.plan === "AI Premium" || userDetails.plan === "LIFETIME") planVal = "AI Premium"
      else if (userDetails.plan === "Team" || userDetails.plan === "ENTERPRISE") planVal = "Team"
      else if (userDetails.plan === "Pro" || userDetails.plan === "PRO") planVal = "Pro"
      setCurrentUser({
        name: userDetails.name,
        email: userDetails.email,
        username: userDetails.username,
        bio: "Tech Enthusiast & Software Engineer.",
        avatar: userDetails.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "UX",
        plan: planVal
      })
    } else {
      setCurrentUser((prev) => {
        if (prev.email && prev.email !== "imam@example.com" && prev.name !== "Imam Ariadi") {
          return prev
        }
        if (role === "admin") {
          return { ...prev, name: "Imam Ariadi (Admin)", email: "imamariadi77@gmail.com", username: "imam_admin", plan: "AI Premium" }
        }
        return { ...prev, name: "Imam Ariadi", email: "gamerapin139@gmail.com", username: "gamerapin139", plan: "Pro" }
      })
    }
  }, [])

  const loginUser = useCallback(async (email: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: UserProfile }>('/api/auth/login', { usernameOrEmail: email, password })
    if (res.success && res.data?.accessToken && res.data?.user) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      setCurrentUser(res.data.user)
      return { success: true }
    }
    return res
  }, [])

  const registerUser = useCallback(async (email: string, username: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: UserProfile }>('/api/auth/register', { email, username, password })
    if (res.success && res.data?.accessToken && res.data?.user) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      setCurrentUser(res.data.user)
      return { success: true }
    }
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/api/auth/logout', { refreshToken: storageService.getItem('nexai_refresh_token') })
    } catch {}
    storageService.removeItem('nexai_access_token')
    storageService.removeItem('nexai_refresh_token')
    apiClient.clearTokens()
    setCurrentUser({ name: "Imam Ariadi", email: "imam@example.com", username: "imam_ariadi", bio: "Tech Enthusiast & Software Engineer.", avatar: "IA", plan: "Free" })
    setIsLoggedIn(false)
    setIsUnlocked(false)
  }, [])

  const lockScreen = useCallback(() => setIsUnlocked(false), [])
  const unlockScreen = useCallback(() => setIsUnlocked(true), [])

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    const { name, email, username, bio, avatar } = data
    const profilePayload: Record<string, unknown> = {}
    if (name) profilePayload.fullName = name
    if (bio) profilePayload.bio = bio
    if (avatar) profilePayload.avatar = avatar
    const res = await apiClient.put<{ user?: UserProfile }>('/api/me', profilePayload)
    if (res.success && res.data?.user) {
      setCurrentUser((prev) => ({ ...prev, ...res.data!.user }))
      return { success: true }
    }
    return res
  }, [])

  const updateSettings = useCallback(async (data: any) => {
    return apiClient.put<{ settings: any }>('/api/settings', data)
  }, [])

  const updatePrivacy = useCallback(async (data: any) => {
    return apiClient.put<{ privacy: any }>('/api/privacy', data)
  }, [])

  const setFeatureFlag = useCallback((flag: keyof FeatureFlags, val: boolean) => {
    setFeatureFlags((prev) => ({ ...prev, [flag]: val }))
  }, [])

  const setAIConsent = useCallback((consent: keyof AIConsents, val: boolean) => {
    setAiConsents((prev) => ({ ...prev, [consent]: val }))
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      try {
        await storageService.init()

        const savedPin = storageService.getItem('nexai_custom_pin') || ''
        const localUnlockReady = storageService.getItem('nexai_local_unlock_ready') === 'true' && savedPin.length === 4
        setCustomPinState(savedPin)
        setHasLocalUnlockSetup(localUnlockReady)

        const token = storageService.getItem('nexai_access_token')
        if (token) {
          apiClient.setTokens(token, storageService.getItem('nexai_refresh_token') || '')

          if (!localUnlockReady) {
            storageService.removeItem('nexai_access_token')
            storageService.removeItem('nexai_refresh_token')
            apiClient.clearTokens()
            return
          }

          const res = await apiClient.get<{ user?: UserProfile }>('/api/me')
          if (res.success && res.data?.user) {
            setCurrentUser(res.data.user)
            setIsLoggedIn(true)
            setIsUnlocked(false)
          } else {
            storageService.removeItem('nexai_access_token')
            storageService.removeItem('nexai_refresh_token')
            apiClient.clearTokens()
          }
        }
      } finally {
        setIsAuthReady(true)
      }
    }
    initAuth()
  }, [])

  useEffect(() => {
    apiClient.setTokenRefreshHandler((accessToken, refreshToken) => {
      storageService.setItem('nexai_access_token', accessToken)
      storageService.setItem('nexai_refresh_token', refreshToken)
    })

    return () => {
      apiClient.setTokenRefreshHandler(undefined)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        isAuthReady, isLoggedIn, isUnlocked, hasLocalUnlockSetup, customPin, setCustomPin,
        currentUser, featureFlags, aiConsents,
        trustedDevices, loginHistory, activeSessions, aiAccessHistory,
        activities, addActivityLog,
        login, loginUser, registerUser, logout,
        lockScreen, unlockScreen,
        updateProfile, updateSettings, updatePrivacy,
        setFeatureFlag, setAIConsent,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
