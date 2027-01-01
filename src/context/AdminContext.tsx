"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type {
  AdminUser, ModuleFlags, FeatureStatus, ProductConfig,
  SharedContent, PaymentGatewayConfig,
  AdminActivityLog, Coupon,
} from "@/types"

interface AdminContextType {
  adminUsers: AdminUser[]
  moduleFlags: ModuleFlags
  productConfig: ProductConfig
  sharedContents: SharedContent[]
  paymentGatewayConfig: PaymentGatewayConfig
  adminActivityLogs: AdminActivityLog[]
  coupons: Coupon[]

  setModuleFlag: (flag: keyof ModuleFlags, val: FeatureStatus) => void
  updateProductConfig: (updates: Partial<ProductConfig>) => void
  updateAdminUser: (userId: string, updates: Partial<AdminUser>) => void
  addAdminUser: (user: AdminUser) => void
  updateSharedContentStatus: (id: string, status: SharedContent["status"]) => void
  updatePaymentGatewayConfig: (gateway: keyof PaymentGatewayConfig, status: PaymentGatewayConfig[keyof PaymentGatewayConfig]) => void
  addAdminActivityLog: (action: string, details: string) => void
  addCoupon: (coupon: Coupon) => void
  deleteCoupon: (code: string) => void
  addFeedback: (feedback: any) => Promise<void>
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [moduleFlags, setModuleFlags] = useState<ModuleFlags>({
    goals: "ENABLED", travel: "ENABLED", wishlist: "ENABLED",
    teams: "ENABLED", billing: "ENABLED",
    notifications: "ENABLED", publicSharing: "ENABLED", activityFeed: "ENABLED",
    socialModule: "ENABLED", feedback: "ENABLED", testimonials: "ENABLED",
  })

  const [productConfig, setProductConfig] = useState<ProductConfig>({
    maintenanceMode: false, registrationEnabled: true, billingEnabled: true,
    publicSharingEnabled: true, teamsEnabled: true,
    travelEnabled: true, goalsEnabled: true,
    apiCoinGeckoKey: "", apiCoinGeckoEndpoint: "",
    apiExchangeRateKey: "", apiExchangeRateEndpoint: "",
    apiFinnhubKey: "", apiFinnhubEndpoint: "",
    apiMetalsKey: "", apiMetalsEndpoint: "",
  })

  const [sharedContents, setSharedContents] = useState<SharedContent[]>([])
  const [paymentGatewayConfig, setPaymentGatewayConfig] = useState<PaymentGatewayConfig>({ stripe: "OFF", midtrans: "ACTIVE", xendit: "OFF" })
  const [adminActivityLogs, setAdminActivityLogs] = useState<AdminActivityLog[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])

  const addAdminActivityLog = useCallback((action: string, details: string) => {
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16)
    setAdminActivityLogs((prev) => [{ id: `alog-${Date.now()}`, action, details, timestamp }, ...prev])
  }, [])

  const setModuleFlag = useCallback((flag: keyof ModuleFlags, val: FeatureStatus) => {
    setModuleFlags((prev) => ({ ...prev, [flag]: val }))
    addAdminActivityLog("Feature Flag Update", `Modul ${flag} diatur ke status ${val}.`)
  }, [addAdminActivityLog])

  const updateProductConfig = useCallback((updates: Partial<ProductConfig>) => {
    setProductConfig((prev) => ({ ...prev, ...updates }))
    Object.entries(updates).forEach(([key, val]) => {
      addAdminActivityLog("Product Configuration Update", `${key} diubah menjadi ${val}.`)
    })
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

  const updateSharedContentStatus = useCallback((id: string, status: SharedContent["status"]) => {
    setSharedContents((prev) => prev.map((item) => item.id === id ? { ...item, status } : item))
    const content = sharedContents.find((c) => c.id === id)
    if (content) {
      addAdminActivityLog("Shared Content Moderated", `Konten "${content.title}" diatur ke status ${status}.`)
    }
  }, [sharedContents, addAdminActivityLog])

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

  const addFeedback = useCallback(async (feedback: any) => {
    await apiClient.post('/api/admin/feedback', feedback)
  }, [])

  // Admin configuration is now in-memory only; data flows through API → database

  return (
    <AdminContext.Provider
      value={{
        adminUsers, moduleFlags, productConfig,
        sharedContents, paymentGatewayConfig, adminActivityLogs,
        coupons,
        setModuleFlag, updateProductConfig, updateAdminUser, addAdminUser,
        updateSharedContentStatus, updatePaymentGatewayConfig,
        addAdminActivityLog, addCoupon, deleteCoupon,
        addFeedback,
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
