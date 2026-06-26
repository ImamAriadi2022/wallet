"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useSearchParams, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldAlert } from "lucide-react"
import FeedbackCenter from "./components/FeedbackCenter"
import TestimonialCenter from "./components/TestimonialCenter"
import CampaignManager from "./components/CampaignManager"
import AdminProfile from "./components/AdminProfile"
import CMSPage from "./components/CMSPage"
import AdminSidebar from "./components/AdminSidebar"
import AdminDashboard from "./components/AdminDashboard"
import AdminFeatureFlags from "./components/AdminFeatureFlags"
import AdminUserDirectory from "./components/AdminUserDirectory"
import AdminAIConfig from "./components/AdminAIConfig"
import AdminPrompts from "./components/AdminPrompts"
import AdminLearningDataset from "./components/AdminLearningDataset"
import AdminPaymentGateway from "./components/AdminPaymentGateway"
import AdminCoupons from "./components/AdminCoupons"
import AdminSharedContents from "./components/AdminSharedContents"
import AdminSystemHealth from "./components/AdminSystemHealth"
import AdminApiTest from "./components/AdminApiTest"
import AdminActivityLogs from "./components/AdminActivityLogs"

export default function AdminView() {
  return (
    <React.Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold animate-pulse">Loading Admin Console...</div>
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
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center shadow-xl mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">
          Akses Ditolak (Akses Terbatas)
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm leading-relaxed">
          Anda tidak memiliki hak istimewa administrator untuk mengakses halaman konsol ini. Silakan kembali ke area kerja utama Anda.
        </p>
        <button
          onClick={() => router.push("/workspace")}
          className="mt-6 nx-btn-primary-solid text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md"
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
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
              Privacy-First Database Protocol Active
            </h4>
            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed font-semibold">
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
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">AI Governance Console</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengelola Prompt Registry (tanpa hardcoding) dan monitoring AI Cost Center.</p>
                </div>
                <AdminAIConfig />
                <AdminPrompts />
                <AdminLearningDataset />
              </div>
            )}

            {currentTab === "monetization" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Monetization Operating Center</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengelola coupon diskon, invoice terdaftar, simulasi gateway pembayaran, dan estimasi revenue.</p>
                </div>
                <AdminPaymentGateway
                  mrr={mrr}
                  arr={arr}
                  totalSubscribers={totalSubscribers}
                  adminUsers={adminUsers}
                />
                <AdminCoupons />
              </div>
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
