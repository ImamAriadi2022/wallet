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

type MeResponse = {
  user?: {
    id?: string
    email?: string
    username?: string
    name?: string
    avatar?: string | null
    createdAt?: string
    subscription?: {
      status?: string
      startedAt?: string
      expiresAt?: string | null
      isLifetime?: boolean
      plan?: {
        name?: string
        slug?: string
        dailyAIQuota?: number
      }
    } | null
    aiQuota?: {
      dailyLimit?: number
      usedToday?: number
    } | null
  }
  profile?: {
    fullName?: string | null
    bio?: string | null
    avatar?: string | null
  } | null
  settings?: {
    theme?: "LIGHT" | "DARK" | "SYSTEM"
    language?: string
    currency?: string
    timezone?: string
    dateFormat?: string
    firstDayOfWeek?: "MONDAY" | "SUNDAY" | "SATURDAY"
    featureBilling?: boolean
    featurePaymentGateway?: boolean
    featureAiPremium?: boolean
    featureTeams?: boolean
  } | null
}

type MeUser = NonNullable<MeResponse["user"]>

interface AuthContextType {
  isAuthReady: boolean
  isLoggedIn: boolean
  isUnlocked: boolean
  hasLocalUnlockSetup: boolean
  customPin: string
  currentUser: UserProfile
  featureFlags: FeatureFlags
  userSettings: {
    theme: "LIGHT" | "DARK" | "SYSTEM"
    language: string
    currency: string
    timezone: string
    dateFormat: string
    firstDayOfWeek: "MONDAY" | "SUNDAY" | "SATURDAY"
  }
  aiConsents: AIConsents
  trustedDevices: TrustedDevice[]
  loginHistory: LoginHistoryEntry[]
  activeSessions: ActiveSession[]
  aiAccessHistory: AIAccessHistoryEntry[]

  setCustomPin: (pin: string) => void
  setupPin: (pin: string) => Promise<{ success: boolean; error?: string; data?: any }>
  login: (role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => void
  loginUser: (email: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  registerUser: (email: string, username: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  logout: () => Promise<void>
  lockScreen: () => void
  unlockScreen: () => void
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string; data?: any }>
  updateUser: (data: { username?: string; email?: string }) => Promise<{ success: boolean; error?: string; data?: any }>
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string; data?: any }>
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
  const [userSettings, setUserSettings] = useState<{
    language: string
    currency: string
    timezone: string
    dateFormat: string
    firstDayOfWeek: "MONDAY" | "SUNDAY" | "SATURDAY"
  }>({
    language: "en",
    currency: "USD",
    timezone: "UTC",
    dateFormat: "DD/MM/YYYY",
    firstDayOfWeek: "MONDAY",
  })
  const [aiConsents, setAiConsents] = useState<AIConsents>({
    analyzeData: true,
    analyzeFinance: true,
    analyzeGoals: true,
    analyzeTasks: true,
    analyzeWishlist: true,
  })
  const [trustedDevices, setTrustedDevices] = useState<TrustedDevice[]>([])
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([])
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([])
  const [aiAccessHistory, setAiAccessHistory] = useState<AIAccessHistoryEntry[]>([])
  const [activities, setActivities] = useState<ActivityLog[]>([])

  const loadActivities = useCallback(async () => {
    const res = await apiClient.get<{ activities: ActivityLog[], aiAccessHistory: AIAccessHistoryEntry[] }>('/api/activities')
    if (res.success && res.data) {
      setActivities(res.data.activities)
      setAiAccessHistory(res.data.aiAccessHistory)
    }
  }, [])

  const addActivityLog = useCallback(async (log: ActivityLog) => {
    const res = await apiClient.post<ActivityLog>('/api/activities', log)
    if (res.success && res.data) {
      setActivities((prev) => [res.data!, ...prev])
    }
  }, [])

  const setCustomPin = useCallback((pin: string) => {
    setCustomPinState(pin)
    storageService.setItem("nexai_custom_pin", pin)
    storageService.setItem("nexai_local_unlock_ready", "true")
    setHasLocalUnlockSetup(true)
  }, [])

  const setupPin = useCallback(async (pin: string) => {
    const res = await apiClient.put<{ success: boolean }>('/api/auth/pin', { pin })
    if (res.success) {
      setCustomPinState(pin)
      storageService.setItem("nexai_custom_pin", pin)
      storageService.setItem("nexai_local_unlock_ready", "true")
      setHasLocalUnlockSetup(true)
    }
    return res
  }, [])

  const mapPlanToUserPlan = useCallback((subscription?: MeUser["subscription"]) => {
    const slug = subscription?.plan?.slug?.toLowerCase() || ""
    if (slug === "lifetime") return "AI Premium"
    if (slug === "enterprise") return "Team"
    if (slug === "pro") return "Pro"
    return "Free"
  }, [])

  const mapSettingsToFeatureFlags = useCallback((settings?: MeResponse["settings"]) => ({
    ENABLE_BILLING: settings?.featureBilling ?? true,
    ENABLE_PAYMENT_GATEWAY: settings?.featurePaymentGateway ?? true,
    ENABLE_PREMIUM_FEATURES: settings?.featureAiPremium ?? true,
    ENABLE_TEAMS: settings?.featureTeams ?? true,
    ENABLE_AI_PREMIUM: settings?.featureAiPremium ?? true,
  }), [])

  const mapSettingsToUserSettings = useCallback((settings?: MeResponse["settings"]) => ({
    theme: settings?.theme ?? "SYSTEM",
    language: settings?.language ?? "en",
    currency: settings?.currency ?? "USD",
    timezone: settings?.timezone ?? "UTC",
    dateFormat: settings?.dateFormat ?? "DD/MM/YYYY",
    firstDayOfWeek: settings?.firstDayOfWeek ?? "MONDAY",
  }), [])

  const mapMeResponseToProfile = useCallback((payload: MeResponse): UserProfile | null => {
    const user = payload.user
    if (!user) return null

    const safeName = payload.profile?.fullName || user.name || user.username || "User"
    return {
      id: user.id,
      name: safeName,
      email: user.email || "",
      username: user.username || "",
      bio: payload.profile?.bio || "",
      avatar: user.avatar || payload.profile?.avatar || safeName.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "UX",
      plan: mapPlanToUserPlan(user.subscription),
      joinedAt: user.createdAt,
    }
  }, [mapPlanToUserPlan])

  const loadTrustedDevices = useCallback(async () => {
    const res = await apiClient.get<TrustedDevice[]>('/api/profile/trusted-devices')
    if (res.success && res.data) {
      setTrustedDevices(res.data)
    }
  }, [])

  const loadSecuritySessions = useCallback(async () => {
    const res = await apiClient.get<{ sessions?: ActiveSession[] }>('/api/auth/security')
    if (res.success && res.data?.sessions) {
      setActiveSessions(res.data.sessions)
    }
  }, [])

  const login = useCallback((role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => {
    setIsLoggedIn(true)
    setIsUnlocked(true)
    if (userDetails) {
      setCurrentUser((prev) => {
        // If prev was already set by loginUser/registerUser from API, keep it
        if (prev.email && prev.email !== "imam@example.com" && prev.name !== "Imam Ariadi") {
          return prev
        }
        const safeName = userDetails.name || userDetails.username || "User"
        let planVal: "Free" | "Pro" | "Team" | "AI Premium" = "Free"
        if (userDetails.plan === "AI Premium" || userDetails.plan === "LIFETIME") planVal = "AI Premium"
        else if (userDetails.plan === "Team" || userDetails.plan === "ENTERPRISE") planVal = "Team"
        else if (userDetails.plan === "Pro" || userDetails.plan === "PRO") planVal = "Pro"
        return {
          ...prev,
          name: safeName,
          email: userDetails.email || prev.email,
          username: userDetails.username || prev.username,
          bio: prev.bio || "Tech Enthusiast & Software Engineer.",
          avatar: prev.avatar || safeName.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "UX",
          plan: planVal,
        }
      })
    }
  }, [])

  const mapUserToProfile = useCallback((user: any, profile?: any): UserProfile => {
    const safeName = profile?.fullName || user.name || user.username || "User"
    return {
      id: user.id,
      name: safeName,
      email: user.email || '',
      username: user.username || '',
      bio: profile?.bio || '',
      avatar: user.avatar || profile?.avatar || safeName.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || 'UX',
      plan: user.subscription?.plan?.slug === "lifetime"
        ? "AI Premium"
        : user.subscription?.plan?.slug === "enterprise"
          ? "Team"
          : user.subscription?.plan?.slug === "pro"
            ? "Pro"
            : "Free",
      joinedAt: user.createdAt,
    }
  }, [])

  const refreshCurrentUserFromMe = useCallback(async () => {
    const res = await apiClient.get<MeResponse>('/api/me')
    if (res.success && res.data?.user) {
      const mapped = mapMeResponseToProfile(res.data)
      if (mapped) {
        setCurrentUser(mapped)
        setFeatureFlags(mapSettingsToFeatureFlags(res.data.settings))
        setUserSettings(mapSettingsToUserSettings(res.data.settings))
        await loadTrustedDevices()
        await loadSecuritySessions()
        return mapped
      }
    }
    return null
  }, [mapMeResponseToProfile, loadTrustedDevices, loadSecuritySessions, mapSettingsToFeatureFlags, mapSettingsToUserSettings])

  const loginUser = useCallback(async (email: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: any }>('/api/auth/login', { usernameOrEmail: email, password })
    if (res.success && res.data?.accessToken && res.data?.user) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      const meProfile = await refreshCurrentUserFromMe()
      const mapped = meProfile || mapUserToProfile(res.data.user)
      setCurrentUser(mapped)
      await loadTrustedDevices()
      await loadSecuritySessions()
      await loadActivities()
      return { success: true, user: mapped }
    }
    return res
  }, [mapUserToProfile, refreshCurrentUserFromMe, loadTrustedDevices, loadSecuritySessions, loadActivities])

  const registerUser = useCallback(async (email: string, username: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: any }>('/api/auth/register', { email, username, password })
    if (res.success && res.data?.accessToken && res.data?.user) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      const meProfile = await refreshCurrentUserFromMe()
      const mapped = meProfile || mapUserToProfile(res.data.user)
      setCurrentUser(mapped)
      await loadTrustedDevices()
      await loadSecuritySessions()
      await loadActivities()
      return { success: true, user: mapped }
    }
    return res
  }, [mapUserToProfile, refreshCurrentUserFromMe, loadTrustedDevices, loadSecuritySessions, loadActivities])

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/api/auth/logout', { refreshToken: storageService.getItem('nexai_refresh_token') })
    } catch {}
    storageService.removeItem('nexai_access_token')
    storageService.removeItem('nexai_refresh_token')
    storageService.removeItem('nexai_custom_pin')
    storageService.removeItem('nexai_local_unlock_ready')
    apiClient.clearTokens()
    setCurrentUser({ name: "Imam Ariadi", email: "imam@example.com", username: "imam_ariadi", bio: "Tech Enthusiast & Software Engineer.", avatar: "IA", plan: "Free" })
    setTrustedDevices([])
    setLoginHistory([])
    setActiveSessions([])
    setActivities([])
    setAiAccessHistory([])
    setIsLoggedIn(false)
    setIsUnlocked(false)
    setHasLocalUnlockSetup(false)
    setCustomPinState("")
  }, [])

  const lockScreen = useCallback(() => setIsUnlocked(false), [])
  const unlockScreen = useCallback(() => setIsUnlocked(true), [])

  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    const { name, bio, avatar } = data
    const profilePayload: Record<string, unknown> = {}
    if (name) profilePayload.fullName = name
    if (bio) profilePayload.bio = bio
    if (avatar) profilePayload.avatar = avatar
    const res = await apiClient.put<{ fullName?: string; bio?: string | null; avatar?: string | null }>('/api/me', profilePayload)
    if (res.success && res.data) {
      setCurrentUser((prev) => ({
        ...prev,
        ...(res.data!.fullName ? { name: res.data!.fullName } : {}),
        ...(res.data!.bio !== undefined ? { bio: res.data!.bio ?? '' } : {}),
        ...(res.data!.avatar !== undefined ? { avatar: res.data!.avatar ?? '' } : {}),
      }))
      return { success: true }
    }
    return res
  }, [])

  const updateUser = useCallback(async (data: { username?: string; email?: string }) => {
    const res = await apiClient.put<{ username?: string; email?: string }>('/api/me', data)
    if (res.success && res.data) {
      setCurrentUser((prev) => ({
        ...prev,
        ...(res.data!.username ? { username: res.data!.username } : {}),
        ...(res.data!.email ? { email: res.data!.email } : {}),
      }))
      return { success: true }
    }
    return res
  }, [])

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const res = await apiClient.put<{ success: boolean }>('/api/auth/change-password', { currentPassword, newPassword })
    return res
  }, [])

  const updateSettings = useCallback(async (data: any) => {
    const res = await apiClient.put<{ settings: any }>('/api/settings', data)
    if (res.success && res.data) {
      setUserSettings((prev) => ({ ...prev, ...mapSettingsToUserSettings(res.data?.settings) }))
      if ("featureBilling" in data || "featurePaymentGateway" in data || "featureAiPremium" in data || "featureTeams" in data) {
        setFeatureFlags((prev) => ({
          ...prev,
          ...(typeof data.featureBilling === "boolean" ? { ENABLE_BILLING: data.featureBilling } : {}),
          ...(typeof data.featurePaymentGateway === "boolean" ? { ENABLE_PAYMENT_GATEWAY: data.featurePaymentGateway } : {}),
          ...(typeof data.featureAiPremium === "boolean" ? { ENABLE_PREMIUM_FEATURES: data.featureAiPremium, ENABLE_AI_PREMIUM: data.featureAiPremium } : {}),
          ...(typeof data.featureTeams === "boolean" ? { ENABLE_TEAMS: data.featureTeams } : {}),
        }))
      }
    }
    return res
  }, [mapSettingsToUserSettings])

  const updatePrivacy = useCallback(async (data: any) => {
    return apiClient.put<{ privacy: any }>('/api/privacy', data)
  }, [])

  const setFeatureFlag = useCallback((flag: keyof FeatureFlags, val: boolean) => {
    setFeatureFlags((prev) => ({ ...prev, [flag]: val }))
    const payload =
      flag === "ENABLE_BILLING" ? { featureBilling: val } :
      flag === "ENABLE_PAYMENT_GATEWAY" ? { featurePaymentGateway: val } :
      flag === "ENABLE_TEAMS" ? { featureTeams: val } :
      flag === "ENABLE_PREMIUM_FEATURES" || flag === "ENABLE_AI_PREMIUM" ? { featureAiPremium: val } :
      {}
    void apiClient.put('/api/settings', payload)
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

          const res = await apiClient.get<MeResponse>('/api/me')
          if (res.success && res.data?.user) {
            const mapped = mapMeResponseToProfile(res.data)
            if (mapped) {
              setCurrentUser(mapped)
              setFeatureFlags(mapSettingsToFeatureFlags(res.data.settings))
              setUserSettings(mapSettingsToUserSettings(res.data.settings))
            }
            setIsLoggedIn(true)
            setIsUnlocked(false)
            await loadTrustedDevices()

            const sessionsRes = await apiClient.get<LoginHistoryEntry[]>('/api/auth/sessions')
            if (sessionsRes.success && sessionsRes.data) {
              setLoginHistory(sessionsRes.data)
            }
            await loadActivities()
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
  }, [loadTrustedDevices, loadSecuritySessions, mapMeResponseToProfile, mapSettingsToFeatureFlags, mapSettingsToUserSettings, loadActivities])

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
        isAuthReady, isLoggedIn, isUnlocked, hasLocalUnlockSetup, customPin, setCustomPin, setupPin,
        currentUser, featureFlags, userSettings, aiConsents,
        trustedDevices, loginHistory, activeSessions, aiAccessHistory,
        activities, addActivityLog,
        login, loginUser, registerUser, logout,
        lockScreen, unlockScreen,
        updateProfile, updateUser, changePassword, updateSettings, updatePrivacy,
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
