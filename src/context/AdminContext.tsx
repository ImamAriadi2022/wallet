"use client"

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type {
  AdminUser, ModuleFlags, FeatureStatus, ProductConfig,
  PromptRegistry, SharedContent, PaymentGatewayConfig,
  AdminActivityLog, Coupon, AIFeedbackLog, ApiIntegrationItem,
} from "@/types"

interface AdminContextType {
  adminUsers: AdminUser[]
  moduleFlags: ModuleFlags
  productConfig: ProductConfig
  promptRegistry: PromptRegistry
  sharedContents: SharedContent[]
  paymentGatewayConfig: PaymentGatewayConfig
  adminActivityLogs: AdminActivityLog[]
  coupons: Coupon[]
  aiUsage: { date: string; used: number; limit: number }
  aiQuotaModal: { show: boolean; used: number; limit: number; plan: string } | null
  apiIntegrations: ApiIntegrationItem[]
  saveApiIntegrations: (updates: ApiIntegrationItem[]) => Promise<boolean>
  saveProductConfig: (updates: Partial<ProductConfig>) => Promise<boolean>

  setModuleFlag: (flag: keyof ModuleFlags, val: FeatureStatus) => void
  updateProductConfig: (updates: Partial<ProductConfig>) => void
  updateAdminUser: (userId: string, updates: Partial<AdminUser>) => void
  addAdminUser: (user: AdminUser) => void
  updatePrompt: (key: keyof PromptRegistry, val: string) => void
  updateSharedContentStatus: (id: string, status: SharedContent["status"]) => Promise<boolean>
  updatePaymentGatewayConfig: (gateway: keyof PaymentGatewayConfig, status: PaymentGatewayConfig[keyof PaymentGatewayConfig]) => void
  addAdminActivityLog: (action: string, details: string) => void
  addCoupon: (coupon: Coupon) => void
  deleteCoupon: (code: string) => void
  verifyAIQuota: (featureName: string) => boolean
  incrementAIUsage: (featureName: string) => void
  setAIQuotaModal: (val: { show: boolean; used: number; limit: number; plan: string } | null) => void
  addFeedback: (feedback: any) => Promise<void>
  aiFeedbackLogs: AIFeedbackLog[]
  logAIFeedback: (promptType: string, originalOutput: unknown, revisedOutput: unknown) => void
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

type AuditLogRecord = {
  id: string
  action: string
  resource: string
  resourceId?: string | null
  metadata?: string | null
  severity?: string
  createdAt: string
}

function prettifyAction(action: string) {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function parseMetadata(metadata: string | null | undefined) {
  if (!metadata) return null
  try {
    return JSON.parse(metadata)
  } catch {
    return metadata
  }
}

function formatTimestamp(value: string | Date) {
  return new Date(value).toISOString().replace("T", " ").slice(0, 16)
}

function mapApiIntegrationsToProductConfig(items: ApiIntegrationItem[]): Partial<ProductConfig> {
  const next: Partial<ProductConfig> = {}
  for (const item of items) {
    if (!item.isActive) continue
    if (item.slot === "crypto") {
      next.apiCoinGeckoKey = item.apiKey
      next.apiCoinGeckoEndpoint = item.endpoint
    }
    if (item.slot === "exchange_rate") {
      next.apiExchangeRateKey = item.apiKey
      next.apiExchangeRateEndpoint = item.endpoint
    }
    if (item.slot === "stocks") {
      next.apiFinnhubKey = item.apiKey
      next.apiFinnhubEndpoint = item.endpoint
    }
    if (item.slot === "metals") {
      next.apiMetalsKey = item.apiKey
      next.apiMetalsEndpoint = item.endpoint
    }
  }
  return next
}

function mapAuditLogToAdminActivityLog(log: AuditLogRecord): AdminActivityLog {
  const metadata = parseMetadata(log.metadata)
  const detailsFromMetadata =
    metadata && typeof metadata === "object" && "details" in metadata
      ? String((metadata as Record<string, unknown>).details ?? "")
      : ""

  const metadataDetails =
    metadata && typeof metadata === "object"
      ? Object.entries(metadata as Record<string, unknown>)
          .map(([key, value]) => `${key}: ${typeof value === "string" ? value : JSON.stringify(value)}`)
          .join(", ")
      : ""

  const details =
    detailsFromMetadata ||
    metadataDetails ||
    `${prettifyAction(log.action)} pada ${log.resource}${log.resourceId ? ` (${log.resourceId})` : ""}`.trim()

  return {
    id: log.id,
    action: prettifyAction(log.action),
    details,
    timestamp: formatTimestamp(log.createdAt),
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const { isAuthReady, isLoggedIn } = useAuth()
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [moduleFlags, setModuleFlags] = useState<ModuleFlags>({
    goals: "ENABLED", travel: "ENABLED", wishlist: "ENABLED",
    teams: "ENABLED", aiFeatures: "ENABLED", billing: "ENABLED",
    notifications: "ENABLED", publicSharing: "ENABLED", activityFeed: "ENABLED",
    socialModule: "ENABLED", feedback: "ENABLED", testimonials: "ENABLED",
  })

  const [productConfig, setProductConfig] = useState<ProductConfig>({
    maintenanceMode: false, registrationEnabled: true, billingEnabled: true,
    aiEnabled: true, publicSharingEnabled: true, teamsEnabled: true,
    travelEnabled: true, goalsEnabled: true,
    aiGeminiEndpoint: "", aiGeminiKey: "",
    aiDeepseekEndpoint: "", aiDeepseekKey: "",
    aiGrokEndpoint: "", aiGrokKey: "",
    apiCoinGeckoKey: "", apiCoinGeckoEndpoint: "",
    apiExchangeRateKey: "", apiExchangeRateEndpoint: "",
    apiFinnhubKey: "", apiFinnhubEndpoint: "",
    apiMetalsKey: "", apiMetalsEndpoint: "",
  })

  const [promptRegistry, setPromptRegistry] = useState<PromptRegistry>({
    goalRoadmap: "", taskBreakdown: "", travelPlanner: "",
    wishlistPlanner: "", projectMilestone: "",
  })

  const [sharedContents, setSharedContents] = useState<SharedContent[]>([])
  const [paymentGatewayConfig, setPaymentGatewayConfig] = useState<PaymentGatewayConfig>({ stripe: "OFF", midtrans: "ACTIVE", xendit: "OFF" })
  const [adminActivityLogs, setAdminActivityLogs] = useState<AdminActivityLog[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [apiIntegrations, setApiIntegrations] = useState<ApiIntegrationItem[]>([])
  const [aiUsage, setAiUsage] = useState<{ date: string; used: number; limit: number }>(() => {
    const today = new Date().toISOString().split("T")[0]
    return { date: today, used: 0, limit: 3 }
  })
  const [aiQuotaModal, setAIQuotaModal] = useState<{ show: boolean; used: number; limit: number; plan: string } | null>(null)
  const [aiFeedbackLogs, setAiFeedbackLogs] = useState<AIFeedbackLog[]>([])

  const loadAdminActivityLogs = useCallback(async () => {
    if (!isAuthReady || !isLoggedIn) {
      setAdminActivityLogs([])
      return
    }

    const res = await apiClient.getPaginated<AuditLogRecord>("/api/admin/audit-logs", 1, 100)
    if (res.success && res.data?.data) {
      setAdminActivityLogs(res.data.data.map(mapAuditLogToAdminActivityLog))
    }
  }, [isAuthReady, isLoggedIn])

  useEffect(() => {
    void loadAdminActivityLogs()
  }, [loadAdminActivityLogs])

  const loadApiIntegrations = useCallback(async () => {
    if (!isAuthReady || !isLoggedIn) {
      setApiIntegrations([])
      return
    }

    const res = await apiClient.get<ApiIntegrationItem[]>('/api/admin/api-integrations')
    if (res.success && res.data) {
      const items = res.data ?? []
      setApiIntegrations(items)
      setProductConfig((prev) => ({ ...prev, ...mapApiIntegrationsToProductConfig(items) }))
    }
  }, [isAuthReady, isLoggedIn])

  useEffect(() => {
    void loadApiIntegrations()
  }, [loadApiIntegrations])

  const loadProductConfig = useCallback(async () => {
    const res = await apiClient.get<ProductConfig>('/api/product-config', { skipAuth: true })
    if (res.success && res.data) {
      setProductConfig((prev) => ({ ...prev, ...res.data! }))
    }
  }, [])

  useEffect(() => {
    void loadProductConfig()
  }, [loadProductConfig])

  const loadSharedContents = useCallback(async () => {
    if (!isAuthReady || !isLoggedIn) {
      setSharedContents([])
      return
    }

    const res = await apiClient.get<SharedContent[]>('/api/admin/public-shares')
    if (res.success && res.data) {
      setSharedContents(res.data)
    }
  }, [isAuthReady, isLoggedIn])

  useEffect(() => {
    void loadSharedContents()
  }, [loadSharedContents])

  const logAIFeedback = useCallback(async (promptType: string, originalOutput: unknown, revisedOutput: unknown) => {
    const res = await apiClient.post<AIFeedbackLog>('/api/ai/feedback', { promptType, originalOutput, revisedOutput })
    if (res.success && res.data) {
      setAiFeedbackLogs((prev) => [...prev, res.data!])
    } else {
      setAiFeedbackLogs((prev) => [...prev, { id: `fb-${Date.now()}`, timestamp: new Date().toISOString(), promptType, originalOutput, revisedOutput }])
    }
  }, [])

  const addAdminActivityLog = useCallback((action: string, details: string) => {
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16)
    const optimisticId = `alog-${Date.now()}`
    setAdminActivityLogs((prev) => [{ id: optimisticId, action, details, timestamp }, ...prev])

    void apiClient.post<AuditLogRecord>("/api/admin/audit-logs", {
      action,
      resource: "AdminConsole",
      details,
      metadata: { details },
      severity: "LOW",
    }).then((res) => {
      if (res.success && res.data) {
        const saved = mapAuditLogToAdminActivityLog(res.data)
        setAdminActivityLogs((prev) => [saved, ...prev.filter((log) => log.id !== optimisticId)])
      }
    })
  }, [])

  const setModuleFlag = useCallback((flag: keyof ModuleFlags, val: FeatureStatus) => {
    setModuleFlags((prev) => ({ ...prev, [flag]: val }))
    addAdminActivityLog("Feature Flag Update", `Modul ${flag} diatur ke status ${val}.`)
  }, [addAdminActivityLog])

  const saveProductConfig = useCallback(async (updates: Partial<ProductConfig>) => {
    const res = await apiClient.put<ProductConfig>('/api/admin/product-config', updates)
    if (res.success && res.data) {
      setProductConfig((prev) => ({ ...prev, ...res.data! }))
      Object.entries(updates).forEach(([key, val]) => {
        const displayVal = (key === "aiGeminiKey" || key === "aiDeepseekKey" || key === "aiGrokKey") ? "••••••••••••••••" : val
        addAdminActivityLog("Product Configuration Update", `${key} diubah menjadi ${displayVal}.`)
      })
      return true
    }
    return false
  }, [addAdminActivityLog])

  const updateProductConfig = useCallback((updates: Partial<ProductConfig>) => {
    setProductConfig((prev) => ({ ...prev, ...updates }))
    void saveProductConfig(updates)
  }, [saveProductConfig])

  const saveApiIntegrations = useCallback(async (updates: ApiIntegrationItem[]) => {
    const res = await apiClient.put<ApiIntegrationItem[]>('/api/admin/api-integrations', { integrations: updates })
    if (res.success && res.data) {
      const items = res.data ?? []
      setApiIntegrations(items)
      setProductConfig((prev) => ({ ...prev, ...mapApiIntegrationsToProductConfig(items) }))
      addAdminActivityLog("API Integration Updated", "Konfigurasi integrasi API diperbarui dan disimpan ke database.")
      return true
    }
    return false
  }, [addAdminActivityLog])

  const addAdminUser = useCallback((user: AdminUser) => {
    setAdminUsers((prev) => [...prev, user])
  }, [])

  const updateAdminUser = useCallback((userId: string, updates: Partial<AdminUser>) => {
    setAdminUsers((prev) => prev.map((u) => u.id === userId ? { ...u, ...updates } : u))
    const user = adminUsers.find((u) => u.id === userId)
    if (user) {
      const details = Object.entries(updates).map(([k, v]) => `${k} -> ${v}`).join(", ")
      addAdminActivityLog("User Subscription Updated", `User ${user.name} (${user.username}) diperbarui: ${details}.`)
    }
  }, [adminUsers, addAdminActivityLog])

  const updatePrompt = useCallback((key: keyof PromptRegistry, val: string) => {
    setPromptRegistry((prev) => ({ ...prev, [key]: val }))
    addAdminActivityLog("Prompt Registry Updated", `Prompt untuk ${key} diperbarui.`)
  }, [addAdminActivityLog])

  const updateSharedContentStatus = useCallback(async (id: string, status: SharedContent["status"]) => {
    const current = sharedContents.find((c) => c.id === id)
    if (!current) return false

    setSharedContents((prev) => prev.map((item) => item.id === id ? { ...item, status } : item))

    const res = await apiClient.put<SharedContent>(`/api/admin/public-shares/${id}`, { status })
    if (res.success && res.data) {
      setSharedContents((prev) => prev.map((item) => item.id === id ? res.data! : item))
      addAdminActivityLog("Shared Content Moderated", `Konten "${current.title}" diatur ke status ${status}.`)
      return true
    }

    void loadSharedContents()
    return false
  }, [sharedContents, addAdminActivityLog, loadSharedContents])

  const updatePaymentGatewayConfig = useCallback((gateway: keyof PaymentGatewayConfig, status: PaymentGatewayConfig[keyof PaymentGatewayConfig]) => {
    setPaymentGatewayConfig((prev) => ({ ...prev, [gateway]: status }))
    addAdminActivityLog("Payment Gateway Configured", `Gateway ${gateway} diubah statusnya menjadi ${status}.`)
  }, [addAdminActivityLog])

  const addCoupon = useCallback((coupon: Coupon) => {
    setCoupons((prev) => [coupon, ...prev])
    addAdminActivityLog("Coupon Created", `Kupon baru dibuat: ${coupon.code} (${coupon.discountPercent}% diskon).`)
  }, [addAdminActivityLog])

  const deleteCoupon = useCallback((code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code))
    addAdminActivityLog("Coupon Deleted", `Kupon ${code} dihapus.`)
  }, [addAdminActivityLog])

  const verifyAIQuota = useCallback((): boolean => {
    if (productConfig.aiEnabled === false || moduleFlags.aiFeatures === "DISABLED") {
      alert("Fitur AI saat ini sedang dinonaktifkan oleh administrator.")
      return false
    }
    const today = new Date().toISOString().split("T")[0]
    let currentUsage = aiUsage
    if (aiUsage.date !== today) {
      currentUsage = { date: today, used: 0, limit: aiUsage.limit }
      setAiUsage(currentUsage)
    }
    if (currentUsage.used >= currentUsage.limit) {
      setAIQuotaModal({ show: true, used: currentUsage.used, limit: currentUsage.limit, plan: "FREE" })
      return false
    }
    return true
  }, [productConfig.aiEnabled, moduleFlags.aiFeatures, aiUsage])

  const incrementAIUsage = useCallback(() => {
    const today = new Date().toISOString().split("T")[0]
    setAiUsage((prev) => {
      const nextUsed = prev.date === today ? prev.used + 1 : 1
      return { date: today, used: nextUsed, limit: prev.limit }
    })
  }, [])

  const addFeedback = useCallback(async (feedback: any) => {
    await apiClient.post('/api/admin/feedback', feedback)
  }, [])

  // Admin configuration is now in-memory only; data flows through API → database

  return (
    <AdminContext.Provider
      value={{
        adminUsers, moduleFlags, productConfig, promptRegistry,
        sharedContents, paymentGatewayConfig, adminActivityLogs,
        apiIntegrations,
        coupons, aiUsage, aiQuotaModal,
        saveProductConfig, setModuleFlag, updateProductConfig, updateAdminUser, addAdminUser,
        updatePrompt, updateSharedContentStatus, updatePaymentGatewayConfig,
        addAdminActivityLog, addCoupon, deleteCoupon, saveApiIntegrations,
        verifyAIQuota, incrementAIUsage, setAIQuotaModal, addFeedback,
        aiFeedbackLogs, logAIFeedback,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider")
  return ctx
}
