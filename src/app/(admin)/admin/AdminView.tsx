"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useSearchParams, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldAlert } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminSidebar from "./components/AdminSidebar"
import AdminDashboard from "./dashboard/DashboardView"
import AdminFeatureFlags from "./feature-flags/FeatureFlagsView"
import AdminUserDirectory from "./users/UsersView"
import AICostRegistryView from "./ai-cost-registry/AICostRegistryView"
import MonetizationView from "./monetization/MonetizationView"
import AdminSharedContents from "./moderation/ModerationView"
import AdminSystemHealth from "./product-settings/ProductSettingsView"
import AdminApiTest from "./api-management/ApiManagementView"
import FeedbackCenter from "./feedback-center/FeedbackCenterView"
import TestimonialCenter from "./testimonial-center/TestimonialCenterView"
import CampaignManager from "./campaigns/CampaignsView"
import CMSPage from "./cms/CMSView"
import AdminProfile from "./profile/ProfileView"
import AdminActivityLogs from "./audit-logs/AuditLogsView"

export default function AdminView() {
  return (
    <React.Suspense fallback={
      <div className={cn("min-h-screen flex flex-col items-center justify-center text-center p-6", colors.background.DEFAULT, "transition-colors duration-300")}>
        <div className={cn(typography.body.small, colors.text.secondary, "font-semibold animate-pulse")}>Loading Admin Console...</div>
      </div>
    }>
      <AdminPageContent />
    </React.Suspense>
  )
}

function AdminPageContent() {
  const { 
    currentUser, aiFeedbackLogs, aiUsage, adminActivityLogs,
    adminUsers, moduleFlags, productConfig, sharedContents,
    coupons, setModuleFlag, updateSharedContentStatus
  } = useApp()

  const searchParams = useSearchParams()
  const router = useRouter()
  const currentTab = searchParams.get("tab") || "dashboard"

  const [searchQuery, setSearchQuery] = useState("")

  const filteredUsers = adminUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalSubscribers = adminUsers.filter(u => u.plan !== "FREE").length
  const freeUsers = adminUsers.filter(u => u.plan === "FREE").length
  const proUsers = adminUsers.filter(u => u.plan === "PRO").length
  const lifetimeUsers = adminUsers.filter(u => u.plan === "LIFETIME").length
  const enterpriseUsers = adminUsers.filter(u => u.plan === "ENTERPRISE").length

  const mrr = proUsers * 149000 + enterpriseUsers * 499000
  const arr = mrr * 12 + lifetimeUsers * 1500000

  const systemLogs = [
    "INFO [14:05:10] NEXAI-Auth-DB cluster syncing complete.",
    "INFO [14:07:32] IPFS-Storage-Sync: Successfully distributed block hash #92819.",
    "INFO [14:09:44] Stripe-Payment-Service: Received ping from sandbox Stripe API.",
    "WARN [14:10:02] CPU load spike detected on node NEXAI-GPU-02 (82%). Auto-scaling active.",
    "INFO [14:15:20] Quota system: verified daily reset logs for user database.",
  ]

  if (currentUser.username !== "admin") {
    return (
      <div className={cn("min-h-screen flex flex-col items-center justify-center text-center p-6", colors.background.DEFAULT, "transition-colors duration-300")}>
        <div className={cn("w-16 h-16", radius.full, colors.danger.bg, colors.danger.border, colors.danger.text, "flex items-center justify-center", shadows.xl, "mb-6")}>
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className={cn("text-xl font-black", colors.text.primary, "tracking-tight")}>
          Akses Ditolak (Akses Terbatas)
        </h1>
        <p className={cn(typography.body.small, colors.text.secondary, "mt-2 max-w-sm leading-relaxed")}>
          Anda tidak memiliki hak istimewa administrator untuk mengakses halaman konsol ini. Silakan kembali ke area kerja utama Anda.
        </p>
        <button
          onClick={() => router.push("/workspace")}
          className={cn("mt-6 nx-btn-primary-solid", colors.text.inverse, "px-5 py-2.5", radius.xl, typography.body.small, "font-bold transition-all", shadows.md)}
        >
          Kembali ke Workspace &rarr;
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-955 text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-violet-500/30 select-none">

      <AdminSidebar currentTab={currentTab} router={router} />

      <main className="flex-1 p-6 sm:p-8 overflow-y-auto min-h-screen">

        <div className="bg-emerald-950/20 border border-emerald-800/20 rounded-3xl p-5 mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className={cn("w-12 h-12", radius["2xl"], colors.success.bg, colors.success.text, "flex items-center justify-center shrink-0")}>
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className={cn(typography.body.small, "font-black", colors.success.text, "flex items-center gap-1.5 uppercase tracking-wide")}>
              Privacy-First Database Protocol Active
            </h4>
            <p className={cn("text-[11px]", colors.text.muted, "mt-1 leading-relaxed font-semibold")}>
              Kunci enkripsi end-to-end lokal melindungi data pribadi pengguna (tugas, catatan transaksi, budget travel). Konsol administrator hanya memfasilitasi rollout fitur global, manajemen quota AI, audit metadata akses, moderasi share, dan record simulasi subscription.
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-8"
          >

            {currentTab === "dashboard" && (
              <AdminDashboard
                adminUsers={adminUsers}
                adminActivityLogs={adminActivityLogs}
                aiUsage={aiUsage}
                productConfig={productConfig}
                totalSubscribers={totalSubscribers}
                freeUsers={freeUsers}
                proUsers={proUsers}
                lifetimeUsers={lifetimeUsers}
                enterpriseUsers={enterpriseUsers}
                mrr={mrr}
                arr={arr}
                systemLogs={systemLogs}
                router={router}
              />
            )}

            {currentTab === "feature-flags" && (
              <AdminFeatureFlags moduleFlags={moduleFlags} setModuleFlag={setModuleFlag} />
            )}

            {currentTab === "users" && (
              <AdminUserDirectory
                adminUsers={adminUsers}
                filteredUsers={filteredUsers}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            )}

            {currentTab === "ai-cost-registry" && (
              <AICostRegistryView />
            )}

            {currentTab === "monetization" && (
              <MonetizationView
                mrr={mrr}
                arr={arr}
                totalSubscribers={totalSubscribers}
                adminUsers={adminUsers}
              />
            )}

            {currentTab === "moderation" && (
              <AdminSharedContents />
            )}

            {currentTab === "product-settings" && (
              <AdminSystemHealth />
            )}

            {currentTab === "api-management" && (
              <AdminApiTest />
            )}

            {currentTab === "feedback-center" && (
              <FeedbackCenter />
            )}

            {currentTab === "testimonial-center" && (
              <TestimonialCenter />
            )}

            {currentTab === "campaigns" && (
              <CampaignManager />
            )}

            {currentTab === "cms" && (
              <CMSPage />
            )}

            {currentTab === "profile" && (
              <AdminProfile />
            )}

            {currentTab === "audit-logs" && (
              <AdminActivityLogs />
            )}

          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  )
}
