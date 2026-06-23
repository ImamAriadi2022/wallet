"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useSearchParams, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { 
  Shield, ShieldAlert, Users, Server, Cpu, Database, 
  Activity, Lock, EyeOff, Search, ToggleLeft, ToggleRight, 
  CreditCard, CheckCircle2, AlertCircle, RefreshCw, Key, MapPin, 
  Clock, Check, Globe, HelpCircle, HardDrive, Edit, Plus, Trash2,
  Settings, Terminal, FileText, Share2, Compass, Wrench, Coins, Sparkles, Download,
  DollarSign, Calendar, Eye, AlertTriangle, ArrowLeftRight, LayoutDashboard, TrendingUp,
   MessageSquareText, MessageSquareQuote, BarChart3, PieChart, Vote, ThumbsUp, Lightbulb, HeartPulse,
  LineChart, ArrowUpDown, GripVertical, User
} from "lucide-react"
import { FeatureStatus, ModuleFlags, ProductConfig, PromptRegistry, SharedContent, PaymentGatewayConfig, AdminUser, Coupon, SurveyCampaign, SurveyQuestion, SurveyAnswer, SurveySubmission, RoadmapFeature, Testimonial, TestimonialStatus, TestimonialCategory } from "@/types"
import FeedbackCenter from "@/components/admin/FeedbackCenter"
import TestimonialCenter from "@/components/admin/TestimonialCenter"
import CampaignManager from "@/components/admin/CampaignManager"
import AdminProfile from "@/components/admin/AdminProfile"
import CMSPage from "@/components/admin/CMSPage"

export default function AdminPage() {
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
    currentUser, loginHistory, activeSessions, aiAccessHistory, aiFeedbackLogs,
    adminUsers, moduleFlags, productConfig, promptRegistry, sharedContents,
    paymentGatewayConfig, adminActivityLogs, aiUsage, coupons,
    setModuleFlag, updateProductConfig, updateAdminUser, updatePrompt,
    updateSharedContentStatus, updatePaymentGatewayConfig, addAdminActivityLog,
    addCoupon, deleteCoupon
  } = useApp()

  const searchParams = useSearchParams()
  const router = useRouter()
  const currentTab = searchParams.get("tab") || "dashboard"

  // Search query for user directory
  const [searchQuery, setSearchQuery] = useState("")

  // Edit user modal state
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [editPlan, setEditPlan] = useState<AdminUser["plan"]>("FREE")
  const [editStatus, setEditStatus] = useState<AdminUser["status"]>("ACTIVE")
  const [editExpiredAt, setEditExpiredAt] = useState("")

  // Edit prompt state
  const [editingPromptKey, setEditingPromptKey] = useState<keyof PromptRegistry | null>(null)
  const [editingPromptValue, setEditingPromptValue] = useState("")

  // Coupon form states
  const [newCouponCode, setNewCouponCode] = useState("")
  const [newCouponDiscount, setNewCouponDiscount] = useState("10")
  const [newCouponExpiry, setNewCouponExpiry] = useState("")

  // Local state for API Credentials to prevent keystroke log spam
  const [geminiEndpoint, setGeminiEndpoint] = useState("")
  const [geminiKey, setGeminiKey] = useState("")
  const [deepseekEndpoint, setDeepseekEndpoint] = useState("")
  const [deepseekKey, setDeepseekKey] = useState("")
  const [grokEndpoint, setGrokEndpoint] = useState("")
  const [grokKey, setGrokKey] = useState("")

  React.useEffect(() => {
    if (productConfig) {
      setGeminiEndpoint(productConfig.aiGeminiEndpoint || "")
      setGeminiKey(productConfig.aiGeminiKey || "")
      setDeepseekEndpoint(productConfig.aiDeepseekEndpoint || "")
      setDeepseekKey(productConfig.aiDeepseekKey || "")
      setGrokEndpoint(productConfig.aiGrokEndpoint || "")
      setGrokKey(productConfig.aiGrokKey || "")
    }
  }, [productConfig])

  const handleSaveApiSettings = () => {
    updateProductConfig({
      aiGeminiEndpoint: geminiEndpoint,
      aiGeminiKey: geminiKey,
      aiDeepseekEndpoint: deepseekEndpoint,
      aiDeepseekKey: deepseekKey,
      aiGrokEndpoint: grokEndpoint,
      aiGrokKey: grokKey,
    })
    alert("AI Engine API configurations for Gemini, Deepseek, and Grok successfully updated and logged.")
  }

  // API Connection Test States
  type TestStatus = { loading: boolean; result: "idle" | "success" | "error"; message: string; time?: string }
  const [apiTests, setApiTests] = useState<Record<string, TestStatus>>({})

  const getInitialTest = (): TestStatus => ({ loading: false, result: "idle", message: "" })

  const runApiTest = async (name: string, testFn: () => Promise<{ ok: boolean; data?: unknown; error?: string }>) => {
    setApiTests((prev) => ({ ...prev, [name]: { loading: true, result: "idle", message: "Menguji koneksi..." } }))
    const startTime = performance.now()
    try {
      const res = await testFn()
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
      if (res.ok) {
        setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "success", message: `Terhubung (${elapsed}s)`, time: elapsed } }))
      } else {
        setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "error", message: res.error || "Gagal terhubung", time: elapsed } }))
      }
    } catch {
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
      setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "error", message: `Error (${elapsed}s)`, time: elapsed } }))
    }
  }

  const testApiButton = (name: string, testFn: () => Promise<{ ok: boolean; error?: string }>) => {
    const state = apiTests[name] || getInitialTest()
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => runApiTest(name, testFn)}
          disabled={state.loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            state.result === "success" ? "bg-emerald-500/10 text-emerald-400" :
            state.result === "error" ? "bg-red-500/10 text-red-400" :
            "bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
          } disabled:opacity-50`}
        >
          {state.loading ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Activity className="w-3 h-3" />
          )}
          {state.loading ? "Menguji..." : "Test Koneksi"}
        </button>
        {state.message && (
          <span className={`text-[10px] font-semibold ${state.result === "success" ? "text-emerald-400" : state.result === "error" ? "text-red-400" : "text-zinc-500"}`}>
            {state.message}
          </span>
        )}
      </div>
    )
  }

  const handleExportDataset = () => {
    if (aiFeedbackLogs.length === 0) {
      alert("Tidak ada dataset yang tersedia untuk diekspor.")
      return
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(aiFeedbackLogs, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `nexai_learning_dataset_${Date.now()}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Safety Gate: If user is not admin, deny access.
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

  // Handle Edit User Submit
  const handleSaveUserEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    const dailyQuota = editPlan === "FREE" ? 3 : editPlan === "PRO" ? 50 : editPlan === "LIFETIME" ? 100 : 999999
    const storageLimit = editPlan === "FREE" ? "50 MB" : editPlan === "PRO" ? "2 GB" : editPlan === "LIFETIME" ? "20 GB" : "100 GB"

    updateAdminUser(editingUser.id, {
      plan: editPlan,
      status: editStatus,
      expiredAt: editExpiredAt,
      dailyAiQuota: dailyQuota,
      storageLimit: storageLimit
    })
    setEditingUser(null)
  }

  // Handle Prompt Save
  const handleSavePrompt = (key: keyof PromptRegistry) => {
    updatePrompt(key, editingPromptValue)
    setEditingPromptKey(null)
  }

  // Handle Create Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCouponCode.trim()) return

    const newCoupon: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      discountPercent: Number(newCouponDiscount) || 10,
      expiryDate: newCouponExpiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      usageCount: 0,
      status: "ACTIVE"
    }

    addCoupon(newCoupon)
    setNewCouponCode("")
    setNewCouponExpiry("")
  }

  // User list search filter
  const filteredUsers = adminUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Dynamic values calculation for dashboard homepage & monetisation
  const totalSubscribers = adminUsers.filter(u => u.plan !== "FREE").length
  const freeUsers = adminUsers.filter(u => u.plan === "FREE").length
  const proUsers = adminUsers.filter(u => u.plan === "PRO").length
  const lifetimeUsers = adminUsers.filter(u => u.plan === "LIFETIME").length
  const enterpriseUsers = adminUsers.filter(u => u.plan === "ENTERPRISE").length

  // MRR & ARR Mock computation
  const mrr = proUsers * 149000 + enterpriseUsers * 499000
  const arr = mrr * 12 + lifetimeUsers * 1500000

  // Mock Invoices list
  const mockInvoices = [
    { id: "INV-9021", user: "Imam Ariadi", plan: "PRO", amount: "Rp 149.000", date: "2026-06-01", status: "Paid" },
    { id: "INV-9022", user: "Rian", plan: "ENTERPRISE", amount: "Rp 499.000", date: "2026-06-05", status: "Paid" },
    { id: "INV-9023", user: "Chelsea", plan: "PRO", amount: "Rp 149.000", date: "2026-06-10", status: "Paid" },
    { id: "INV-9024", user: "Siti", plan: "LIFETIME", amount: "Rp 1.500.000", date: "2026-06-15", status: "Paid" },
    { id: "INV-9025", user: "Budi", plan: "PRO (Suspended)", amount: "Rp 0 (Refunded)", date: "2026-06-18", status: "Refunded" },
  ]

  // Mock server status
  const systemLogs = [
    "INFO [14:05:10] NEXAI-Auth-DB cluster syncing complete.",
    "INFO [14:07:32] IPFS-Storage-Sync: Successfully distributed block hash #92819.",
    "INFO [14:09:44] Stripe-Payment-Service: Received ping from sandbox Stripe API.",
    "WARN [14:10:02] CPU load spike detected on node NEXAI-GPU-02 (82%). Auto-scaling active.",
    "INFO [14:15:20] Quota system: verified daily reset logs for user database.",
  ]

  return (
    <div className="min-h-screen bg-zinc-955 text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-violet-500/30 select-none">
      
      {/* 1. DEDICATED ADMIN SIDEBAR */}
      <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8.5 h-8.5 rounded-xl bg-zinc-900 flex items-center justify-center shadow-lg overflow-hidden">
              <Image src="/assets/logonexai.webp" alt="Nexai" width={34} height={34} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-black text-sm tracking-tight text-white uppercase leading-none">NEXAI ADMIN</h1>
              <span className="text-[9px] font-black tracking-wider text-emerald-400 uppercase mt-1 block">Console v3.0</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Operasional</span>
            
            {[
              { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard },
              { id: "feature-flags", label: "Feature Flags", icon: Wrench },
              { id: "users", label: "Subscription Directory", icon: Users },
              { id: "ai-cost-registry", label: "AI Cost & Registry", icon: Cpu },
              { id: "monetization", label: "Monetization Center", icon: Coins },
              { id: "moderation", label: "Public Share Moderation", icon: Share2 },
              { id: "product-settings", label: "Product Configuration", icon: Settings },
              { id: "api-management", label: "API Management", icon: Key },
              { id: "audit-logs", label: "Admin Audit Logs", icon: Terminal },
            ].map((tab) => {
              const active = currentTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/admin?tab=${tab.id}`)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                    active 
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-500/5" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-emerald-400" : "text-zinc-500"}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <nav className="flex flex-col gap-1 mt-6">
            <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Feedback Center</span>
            {[
            { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
            { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
          ].map((tab) => {
              const active = currentTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/admin?tab=${tab.id}`)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                    active 
                      ? "bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-md shadow-amber-500/5" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-amber-400" : "text-zinc-500"}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <nav className="flex flex-col gap-1 mt-6">
            <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Campaigns</span>
            {[
            { id: "campaigns", label: "Campaign Manager", icon: TrendingUp },
          ].map((tab) => {
              const active = currentTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/admin?tab=${tab.id}`)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                    active 
                      ? "bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md shadow-sky-500/5" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-sky-400" : "text-zinc-500"}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <nav className="flex flex-col gap-1 mt-6">
            <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Marketing</span>
            {[
            { id: "cms", label: "Landing Page CMS", icon: Globe },
          ].map((tab) => {
              const active = currentTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/admin?tab=${tab.id}`)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                    active 
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-500/5" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-emerald-400" : "text-zinc-500"}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <nav className="flex flex-col gap-1 mt-6">
            <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Profile & Security</span>
            {[
            { id: "profile", label: "Admin Profile", icon: User },
          ].map((tab) => {
              const active = currentTab === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(`/admin?tab=${tab.id}`)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                    active 
                      ? "bg-violet-500/10 border border-violet-500/20 text-violet-400 shadow-md shadow-violet-500/5" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-violet-400" : "text-zinc-500"}`} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

      </aside>

      {/* 2. MAIN ADMIN CONTENT CONTAINER */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto min-h-screen">
        
        {/* PRIVACY WARNING BANNER */}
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

        {/* Dynamic Tab Renderers */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-8"
          >
            
            {/* TAB: DASHBOARD HOMEPAGE */}
            {currentTab === "dashboard" && (
              <div className="space-y-8">
                {/* Header title */}
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Product Operations Dashboard</h2>
                  <p className="text-xs text-zinc-400 mt-1">Metrik performa operasional, billing, dan rollout fitur platform NEXAI OS.</p>
                </div>

                {/* Counters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <Users className="w-5 h-5 text-emerald-400" />
                      <span className="text-[8px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Aktif</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Total User Terdaftar</span>
                      <h3 className="text-xl font-black text-white mt-1">{adminUsers.length} Users</h3>
                      <p className="text-[9px] text-zinc-500 mt-1">{totalSubscribers} paid subscribers ({Math.round(totalSubscribers / adminUsers.length * 100)}% conversion)</p>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <Cpu className="w-5 h-5 text-violet-400" />
                      <span className="text-[8px] font-black uppercase text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded">Hari Ini</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Permintaan AI Hari Ini</span>
                      <h3 className="text-xl font-black text-white mt-1">{aiUsage.used} Requests</h3>
                      <p className="text-[9px] text-zinc-500 mt-1">Model: Gemini 1.5 & Claude 3.5 nodes</p>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <Coins className="w-5 h-5 text-amber-400" />
                      <span className="text-[8px] font-black uppercase text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">Simulasi</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Monthly Recurring Revenue</span>
                      <h3 className="text-xl font-black text-white mt-1">Rp {(mrr).toLocaleString("id-ID")}</h3>
                      <p className="text-[9px] text-zinc-500 mt-1">ARR Projected: Rp {(arr).toLocaleString("id-ID")}</p>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <Activity className="w-5 h-5 text-pink-400" />
                      <span className="text-[8px] font-black uppercase text-pink-400 bg-pink-500/10 px-1.5 py-0.5 rounded">99.98%</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Latensi API Gateway</span>
                      <h3 className="text-xl font-black text-white mt-1">12 ms</h3>
                      <p className="text-[9px] text-zinc-500 mt-1">Inference Engine respons average</p>
                    </div>
                  </div>
                </div>

                {/* Subsections: Rollout & Logs */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Subscription Distribution */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Subscription Distribution</h3>
                      <div className="space-y-3 font-bold text-xs">
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span className="text-zinc-400">Enterprise Users</span>
                          <span className="text-emerald-400 font-extrabold">{enterpriseUsers}</span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span className="text-zinc-400">Lifetime Users</span>
                          <span className="text-violet-400 font-extrabold">{lifetimeUsers}</span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span className="text-zinc-400">Pro Plan Users</span>
                          <span className="text-blue-400 font-extrabold">{proUsers}</span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span className="text-zinc-400">Free Tier Users</span>
                          <span className="text-zinc-500 font-extrabold">{freeUsers}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-extrabold">Data disinkronisasi ke mock database</span>
                    </div>
                  </div>

                  {/* System Configuration Status */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">System Core Status</h3>
                      <div className="space-y-3 text-xs font-bold">
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span>Maintenance Mode</span>
                          <span className={productConfig.maintenanceMode ? "text-amber-500" : "text-emerald-500"}>
                            {productConfig.maintenanceMode ? "ACTIVE (RESTRICTED)" : "OFF (OPERATIONAL)"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span>Billing System</span>
                          <span className={productConfig.billingEnabled ? "text-emerald-500" : "text-red-500"}>
                            {productConfig.billingEnabled ? "ENABLED" : "DISABLED"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span>AI Engine Core</span>
                          <span className={productConfig.aiEnabled ? "text-emerald-500" : "text-red-500"}>
                            {productConfig.aiEnabled ? "ACTIVE" : "SHUTDOWN"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 bg-zinc-955 border border-zinc-800 rounded-xl">
                          <span>Registration Gate</span>
                          <span className={productConfig.registrationEnabled ? "text-emerald-500" : "text-red-500"}>
                            {productConfig.registrationEnabled ? "OPEN" : "CLOSED"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
                      <button
                        onClick={() => router.push("/admin?tab=product-settings")}
                        className="text-[9px] text-emerald-400 hover:text-emerald-300 uppercase tracking-wider font-extrabold outline-none"
                      >
                        Ubah Konfigurasi &rarr;
                      </button>
                    </div>
                  </div>

                  {/* Recent Logs summary */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Core Infrastructure Logs</h3>
                      <div className="bg-zinc-955 p-3 rounded-2xl font-mono text-[9px] text-zinc-400 space-y-1.5 max-h-40 overflow-y-auto">
                        {systemLogs.map((log, idx) => (
                          <div key={idx} className={log.includes("WARN") ? "text-amber-500" : "text-emerald-500"}>
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-extrabold animate-pulse">Node latency: Stable</span>
                    </div>
                  </div>
                </div>

                {/* Recent Activities Timeline */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Aktivitas Sistem & Admin Terbaru</h3>
                  <div className="divide-y divide-zinc-800">
                    {adminActivityLogs.slice(0, 3).map((log) => (
                      <div key={log.id} className="py-3 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="font-black text-white">{log.action}</span>
                          <p className="text-zinc-500 font-semibold">{log.details}</p>
                        </div>
                        <span className="text-[10px] text-zinc-650 font-bold">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: FEATURE FLAGS MANAGER */}
            {currentTab === "feature-flags" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Feature Flags Manager</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengontrol rollout fitur platform NEXAI secara real-time tanpa mengubah source code.</p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="divide-y divide-zinc-800">
                    {[
                      { key: "goals" as const, name: "Goals OS Module", desc: "Modul pengaturan target finansial, roadmap, dan capaian hidup." },
                      { key: "travel" as const, name: "Travel Planning Module", desc: "Modul menabung travel saving, checklist barang, dan agenda harian." },
                      { key: "wishlist" as const, name: "Wishlist OS Module", desc: "Modul tabungan impian dengan AI weekly saving calculator." },
                      { key: "teams" as const, name: "Teams Workspace Module", desc: "Modul kolaborasi multi-user, pembagian tugas proyek tim." },
                      { key: "aiFeatures" as const, name: "AI Core Engines Integration", desc: "Modul pemicu asisten kecerdasan NEXAI." },
                      { key: "billing" as const, name: "Billing Systems Module", desc: "Portal pemilihan paket billing, invoice, dan coupon code." },
                      { key: "notifications" as const, name: "Global Notification Systems", desc: "Layanan penyalur notifikasi tugas dan target real-time." },
                      { key: "publicSharing" as const, name: "Public URL Sharing Gate", desc: "Fasilitas share link publik untuk goals/trips." },
                      { key: "activityFeed" as const, name: "Activity Logs Module", desc: "Menu penampil data transparansi audit data dan aktivitas." },
                      { key: "socialModule" as const, name: "Social & Kondangan Module", desc: "Portal pencatatan sumbangan perkumpulan dan interaksi sosial." },
                    ].map((f) => {
                      const currentStatus = moduleFlags[f.key] || "ENABLED"
                      return (
                        <div key={f.key} className="flex flex-col sm:flex-row sm:items-center justify-between py-4.5 gap-4">
                          <div className="space-y-1">
                            <h4 className="text-xs font-black text-white">{f.name}</h4>
                            <p className="text-[10px] text-zinc-450 font-semibold">{f.desc}</p>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            {/* Badges */}
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                              currentStatus === "ENABLED" 
                                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" 
                                : currentStatus === "BETA"
                                ? "bg-violet-500/10 border border-violet-500/20 text-violet-400"
                                : currentStatus === "DEPRECATED"
                                ? "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                                : "bg-red-500/10 border border-red-500/20 text-red-400"
                            }`}>
                              {currentStatus}
                            </span>

                            {/* Selector */}
                            <select
                              value={currentStatus}
                              onChange={(e) => setModuleFlag(f.key, e.target.value as FeatureStatus)}
                              className="bg-zinc-950 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                            >
                              <option value="ENABLED">ENABLED</option>
                              <option value="BETA">BETA</option>
                              <option value="DEPRECATED">DEPRECATED</option>
                              <option value="DISABLED">DISABLED</option>
                            </select>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: USER SUBSCRIPTIONS */}
            {currentTab === "users" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black text-white uppercase tracking-wider">Subscription Directory</h2>
                    <p className="text-xs text-zinc-400 mt-1">Manajemen keanggotaan, penyesuaian paket subscription, dan monitoring status user.</p>
                  </div>
                  
                  {/* Search */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Cari nama, email, username..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold outline-none transition-colors text-white"
                    />
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-black uppercase text-[9px] tracking-wider pb-3">
                        <th className="pb-3">User</th>
                        <th className="pb-3">Subscription</th>
                        <th className="pb-3">AI Quota</th>
                        <th className="pb-3">Penyimpanan</th>
                        <th className="pb-3">Mulai / Berakhir</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
                      {filteredUsers.map((u) => {
                        const planColor = u.plan === "FREE" ? "text-zinc-500" : u.plan === "PRO" ? "text-blue-400" : u.plan === "LIFETIME" ? "text-violet-400" : "text-emerald-400"
                        return (
                          <tr key={u.id} className="hover:bg-zinc-800/20 transition-colors">
                            <td className="py-3.5">
                              <span className="text-white font-bold block">{u.name}</span>
                              <span className="text-[10px] text-zinc-550 block">@{u.username} • {u.email}</span>
                            </td>
                            <td className="py-3.5">
                              <span className={`text-[10px] font-black uppercase tracking-wider ${planColor}`}>
                                {u.plan}
                              </span>
                            </td>
                            <td className="py-3.5">
                              <span className="text-white font-bold">{u.dailyAiQuota === 9999 ? "Unlimited" : `${u.dailyAiQuota} req/day`}</span>
                            </td>
                            <td className="py-3.5 text-zinc-400">{u.storageLimit}</td>
                            <td className="py-3.5 text-zinc-400 text-[10px]">
                              <span>{u.startedAt}</span>
                              <span className="block text-zinc-550">{u.expiredAt}</span>
                            </td>
                            <td className="py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                                u.status === "ACTIVE" || u.status === "LIFETIME"
                                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" 
                                  : u.status === "SUSPENDED"
                                  ? "bg-red-500/10 border border-red-500/20 text-red-400"
                                  : "bg-zinc-500/10 border border-zinc-800 text-zinc-500"
                              }`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => {
                                  setEditingUser(u)
                                  setEditPlan(u.plan)
                                  setEditStatus(u.status)
                                  setEditExpiredAt(u.expiredAt)
                                }}
                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl text-[10px] font-black transition-all outline-none inline-flex items-center gap-1"
                              >
                                <Edit className="w-3 h-3" />
                                Manage
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: AI COST & REGISTRY */}
            {currentTab === "ai-cost-registry" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">AI Governance Console</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengelola Prompt Registry (tanpa hardcoding) dan monitoring AI Cost Center.</p>
                </div>

                {/* AI Cost Center */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-violet-400" />
                    AI Cost Center & Metrics
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Accumulated Monthly Requests</span>
                      <h4 className="text-lg font-black text-white mt-1">14,204 reqs</h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Mock API token usage tracking</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Estimated Cost Center</span>
                      <h4 className="text-lg font-black text-emerald-400 mt-1">$42.82</h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Calculated at model pricing rate</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Most Used Engine</span>
                      <h4 className="text-lg font-black text-white mt-1">Task Breakdown</h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Accounted for 42% of usage</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Provider Distribution</span>
                      <div className="flex gap-2 items-center mt-2.5">
                        <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-blue-400">Gemini: 65%</span>
                        <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-amber-400">Claude: 25%</span>
                        <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">OpenAI: 10%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prompt Registry */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    Prompt Registry Configuration
                  </h3>

                  <div className="space-y-4">
                    {[
                      { key: "goalRoadmap" as const, name: "Goal Roadmap Prompt", desc: "Template untuk memproses goals menjadi roadmap dan milestones." },
                      { key: "taskBreakdown" as const, name: "Task Breakdown Prompt", desc: "Template memecah tugas Kanban menjadi sub-tugas tim developer." },
                      { key: "travelPlanner" as const, name: "Travel Planner Prompt", desc: "Template merancang alokasi budget, checklist, dan agenda liburan." },
                      { key: "wishlistPlanner" as const, name: "Wishlist Planner Prompt", desc: "Template simulator rencana menabung dan weekly target wishlist." },
                      { key: "projectMilestone" as const, name: "Project Milestone Prompt", desc: "Template membuat timeline milestone fase siklus hidup proyek." },
                    ].map((p) => {
                      const isEditing = editingPromptKey === p.key
                      return (
                        <div key={p.key} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4.5 space-y-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="text-xs font-black text-white">{p.name}</h4>
                              <p className="text-[9px] text-zinc-550 font-semibold">{p.desc}</p>
                            </div>
                            
                            {isEditing ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleSavePrompt(p.key)}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-xl text-[10px] font-black transition-all"
                                >
                                  Simpan
                                </button>
                                <button
                                  onClick={() => setEditingPromptKey(null)}
                                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-405 px-3 py-1 rounded-xl text-[10px] font-black transition-all"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingPromptKey(p.key)
                                  setEditingPromptValue(promptRegistry[p.key] || "")
                                }}
                                className="bg-zinc-800 hover:bg-zinc-750 text-zinc-300 px-3 py-1 rounded-xl text-[10px] font-black transition-all"
                              >
                                Edit Prompt
                              </button>
                            )}
                          </div>

                          {isEditing ? (
                            <textarea
                              value={editingPromptValue}
                              onChange={(e) => setEditingPromptValue(e.target.value)}
                              rows={3}
                              className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl p-3 text-xs font-semibold outline-none text-white font-mono"
                            />
                          ) : (
                            <pre className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-[10px] font-mono text-zinc-400 max-h-24 overflow-y-auto whitespace-pre-wrap">
                              {promptRegistry[p.key]}
                            </pre>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* AI Dataset logs */}
                 <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                   <div className="flex justify-between items-center">
                     <h3 className="text-xs font-black text-white uppercase tracking-wider">Dataset Umpan Balik AI (AI Learning Logs)</h3>
                     <button
                       onClick={handleExportDataset}
                       className="flex items-center gap-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 outline-none"
                     >
                       <Download className="w-3.5 h-3.5" />
                       Export Dataset (JSON)
                     </button>
                   </div>
                  
                  <div className="space-y-4">
                    {aiFeedbackLogs.length === 0 ? (
                      <div className="text-center py-6 text-zinc-500 text-[10px] font-bold">
                        Belum ada data feedback dataset tersimpan.
                      </div>
                    ) : (
                      aiFeedbackLogs.map((fb) => (
                        <div key={fb.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-[10px] font-semibold space-y-3">
                          <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                            <span className="bg-violet-500/10 text-violet-400 px-2 py-0.5 rounded uppercase font-black tracking-wider text-[8px]">
                              {fb.promptType}
                            </span>
                            <span className="text-zinc-500">{fb.timestamp}</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <span className="text-red-400 font-black uppercase tracking-wider text-[8px]">Original Output:</span>
                              <pre className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl max-h-24 overflow-y-auto text-[9px] font-mono text-zinc-405 whitespace-pre-wrap">
                                {typeof fb.originalOutput === "string" ? fb.originalOutput : JSON.stringify(fb.originalOutput, null, 2)}
                              </pre>
                            </div>
                            <div className="space-y-1">
                              <span className="text-emerald-400 font-black uppercase tracking-wider text-[8px]">Revised Output:</span>
                              <pre className="p-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl max-h-24 overflow-y-auto text-[9px] font-mono text-emerald-400 whitespace-pre-wrap">
                                {typeof fb.revisedOutput === "string" ? fb.revisedOutput : JSON.stringify(fb.revisedOutput, null, 2)}
                              </pre>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: MONETIZATION CENTER */}
            {currentTab === "monetization" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Monetization Operating Center</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengelola coupon diskon, invoice terdaftar, simulasi gateway pembayaran, dan estimasi revenue.</p>
                </div>

                {/* Revenue statistics and projections */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    Revenue Projections Simulation
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Projected MRR</span>
                      <h4 className="text-lg font-black text-white mt-1">Rp {(mrr).toLocaleString("id-ID")}</h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Recurring SaaS revenue basis</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Projected ARR</span>
                      <h4 className="text-lg font-black text-emerald-400 mt-1">Rp {(arr).toLocaleString("id-ID")}</h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Projected annual billing with lifetime fees</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                      <span className="text-[9px] uppercase font-black text-zinc-500">Subscriber Conversion</span>
                      <h4 className="text-lg font-black text-white mt-1">
                        {Math.round(totalSubscribers / adminUsers.length * 100)}%
                      </h4>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Ratio of active paid users</p>
                    </div>
                  </div>
                </div>

                {/* Gateway config placeholder */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-blue-400" />
                    Payment Gateway Config (Mock)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { key: "stripe" as const, name: "Stripe API Integration", disabled: true, note: "Deprecated / Locked" },
                      { key: "midtrans" as const, name: "Midtrans Payment Indonesia", disabled: false, note: "Fixed/Active Gateway" },
                      { key: "xendit" as const, name: "Xendit Gateway Asia", disabled: true, note: "Deprecated / Locked" },
                    ].map((g) => (
                      <div key={g.key} className={`p-4.5 border rounded-2xl space-y-3 transition-colors ${
                        g.disabled ? "bg-zinc-950/40 border-zinc-900 opacity-60" : "bg-zinc-950 border-zinc-800"
                      }`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-xs font-black text-white block">{g.name}</span>
                            <span className="text-[8px] text-zinc-500 font-bold">{g.note}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                            paymentGatewayConfig[g.key] === "ACTIVE"
                              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                              : paymentGatewayConfig[g.key] === "COMING_SOON"
                              ? "bg-violet-500/10 border border-violet-500/20 text-violet-400"
                              : "bg-zinc-800 text-zinc-500"
                          }`}>
                            {paymentGatewayConfig[g.key]}
                          </span>
                        </div>
                        
                        <select
                          value={paymentGatewayConfig[g.key]}
                          disabled={g.disabled}
                          onChange={(e) => updatePaymentGatewayConfig(g.key, e.target.value as PaymentGatewayConfig[typeof g.key])}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-white outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="OFF">OFF</option>
                          <option value="COMING_SOON">COMING SOON</option>
                          <option value="PLANNED">PLANNED</option>
                          <option value="ACTIVE">ACTIVE</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coupon Code Manager */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Coupon List */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">Coupon Code Directory</h3>
                    
                    <div className="divide-y divide-zinc-800">
                      {coupons.map((c) => (
                        <div key={c.code} className="py-3.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-extrabold text-white bg-zinc-800 border border-zinc-700 px-2 py-1 rounded-xl font-mono text-[10px]">
                              {c.code}
                            </span>
                            <span className="text-zinc-550 ml-2 font-bold">{c.discountPercent}% discount</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                              c.status === "ACTIVE" 
                                ? "bg-emerald-500/10 text-emerald-400" 
                                : "bg-zinc-800 text-zinc-500"
                            }`}>
                              {c.status}
                            </span>
                            
                            <button
                              onClick={() => deleteCoupon(c.code)}
                              className="text-red-400 hover:text-red-300 p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 transition-colors outline-none"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Create Coupon Form */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">Create Promotional Coupon</h3>
                    
                    <form onSubmit={handleCreateCoupon} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Coupon Code</label>
                          <input
                            type="text"
                            placeholder="e.g. SUMMER50"
                            value={newCouponCode}
                            onChange={(e) => setNewCouponCode(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Discount (%)</label>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={newCouponDiscount}
                            onChange={(e) => setNewCouponDiscount(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Expiry Date</label>
                        <input
                          type="date"
                          value={newCouponExpiry}
                          onChange={(e) => setNewCouponExpiry(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Tambah Kupon Baru
                      </button>
                    </form>
                  </div>
                </div>

                {/* Invoices List */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Billing History Invoices</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500 uppercase font-black text-[9px] pb-2">
                          <th className="pb-2">Invoice ID</th>
                          <th className="pb-2">User</th>
                          <th className="pb-2">Plan</th>
                          <th className="pb-2">Amount</th>
                          <th className="pb-2">Date</th>
                          <th className="pb-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
                        {mockInvoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="py-3 font-bold text-white">{inv.id}</td>
                            <td className="py-3">{inv.user}</td>
                            <td className="py-3">
                              <span className="bg-zinc-800 border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded text-[10px]">
                                {inv.plan}
                              </span>
                            </td>
                            <td className="py-3 font-bold text-white">{inv.amount}</td>
                            <td className="py-3 text-zinc-500">{inv.date}</td>
                            <td className="py-3 text-right">
                              <span className="px-2 py-0.5 rounded text-[8px] font-black bg-emerald-500/10 text-emerald-400">
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PUBLIC SHARE MODERATION */}
            {currentTab === "moderation" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Public Share Moderation</h2>
                  <p className="text-xs text-zinc-400 mt-1">Review dan moderasi konten Goal Share / Travel Share yang dipublikasikan pengguna.</p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 font-black uppercase text-[9px] tracking-wider pb-3">
                        <th className="pb-3">Shared Content</th>
                        <th className="pb-3">Type</th>
                        <th className="pb-3">Owner</th>
                        <th className="pb-3">Published Date</th>
                        <th className="pb-3">Total Views</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
                      {sharedContents.map((s) => (
                        <tr key={s.id} className="hover:bg-zinc-800/20 transition-colors">
                          <td className="py-3.5">
                            <span className="text-white font-bold block">{s.title}</span>
                            <span className="text-[10px] text-zinc-500 block">ID: {s.id}</span>
                          </td>
                          <td className="py-3.5">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              s.type === "GOAL" ? "bg-pink-500/10 text-pink-400" : "bg-emerald-500/10 text-emerald-400"
                            }`}>
                              {s.type}
                            </span>
                          </td>
                          <td className="py-3.5 text-white">{s.owner}</td>
                          <td className="py-3.5 text-zinc-550">{s.sharedAt}</td>
                          <td className="py-3.5 text-zinc-550 font-bold">{s.views} views</td>
                          <td className="py-3.5">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                              s.status === "VISIBLE" 
                                ? "bg-emerald-500/10 text-emerald-400" 
                                : s.status === "HIDDEN"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-zinc-805 text-zinc-500"
                            }`}>
                              {s.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right space-x-1">
                            {s.status === "VISIBLE" ? (
                              <button
                                onClick={() => updateSharedContentStatus(s.id, "HIDDEN")}
                                className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                              >
                                Hide Content
                              </button>
                            ) : (
                              <button
                                onClick={() => updateSharedContentStatus(s.id, "VISIBLE")}
                                className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                              >
                                Unhide
                              </button>
                            )}
                            <button
                              onClick={() => updateSharedContentStatus(s.id, "ARCHIVED")}
                              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                            >
                              Archive
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: PRODUCT SETTINGS */}
            {currentTab === "product-settings" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Product Configuration</h2>
                  <p className="text-xs text-zinc-400 mt-1">Mengonfigurasi parameters dan mode operasional global platform NEXAI OS.</p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">System Toggles</h3>
                  
                  <div className="divide-y divide-zinc-800">
                    {[
                      { key: "maintenanceMode" as const, name: "System Maintenance Mode", desc: "Membatasi akses area kerja pengguna (user workspace) untuk rilis pemeliharaan." },
                      { key: "registrationEnabled" as const, name: "Allow New User Registration", desc: "Membuka atau menutup gerbang pendaftaran akun baru platform." },
                      { key: "billingEnabled" as const, name: "Enable Monetization Billing System", desc: "Mengaktifkan menu pemilihan paket berbayar dan gate checkout." },
                      { key: "aiEnabled" as const, name: "Activate AI Inference Engines", desc: "Menyalakan komputasi inference model AI (Gemini/Claude) global." },
                      { key: "publicSharingEnabled" as const, name: "Allow Public Content Sharing", desc: "Mengaktifkan pemicu share link publik untuk goals/trips." },
                      { key: "teamsEnabled" as const, name: "Enable Teams Workspaces", desc: "Mengizinkan kolaborasi dan workspace tim." },
                      { key: "travelEnabled" as const, name: "Enable Travel Planning Module", desc: "Mengaktifkan fitur modul perjalanan." },
                      { key: "goalsEnabled" as const, name: "Enable Goals OS Module", desc: "Mengaktifkan fitur modul pencapaian hidup." },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between py-4">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-black text-white">{item.name}</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold">{item.desc}</p>
                        </div>
                        
                        <button
                          onClick={() => updateProductConfig({ [item.key]: !productConfig[item.key] })}
                          className="text-zinc-500 hover:text-white transition-colors outline-none font-bold"
                        >
                          {productConfig[item.key] ? (
                            <ToggleRight className="w-9 h-9 text-emerald-400" />
                          ) : (
                            <ToggleLeft className="w-9 h-9 text-zinc-800" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                 {/* AI API Configuration Card */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    AI Engine API Configuration
                  </h3>

                  <div className="space-y-6 divide-y divide-zinc-800">
                    {/* Gemini Section */}
                    <div className="space-y-4">
                      <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Gemini AI Engine</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                          <input
                            type="text"
                            value={geminiEndpoint}
                            onChange={(e) => setGeminiEndpoint(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                          <input
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        {testApiButton("gemini", async () => {
                          if (!geminiKey) return { ok: false, error: "API key kosong" }
                          const url = `${geminiEndpoint}:generateContent?key=${geminiKey}`
                          const res = await fetch(url, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ contents: [{ parts: [{ text: "Hi" }] }] }),
                          })
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                          return { ok: true }
                        })}
                      </div>
                    </div>

                    {/* Deepseek Section */}
                    <div className="space-y-4 pt-6">
                      <span className="text-[10px] font-black uppercase text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">Deepseek AI Engine</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                          <input
                            type="text"
                            value={deepseekEndpoint}
                            onChange={(e) => setDeepseekEndpoint(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                          <input
                            type="password"
                            value={deepseekKey}
                            onChange={(e) => setDeepseekKey(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        {testApiButton("deepseek", async () => {
                          if (!deepseekKey) return { ok: false, error: "API key kosong" }
                          const res = await fetch(deepseekEndpoint, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${deepseekKey}` },
                            body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: "Hi" }], max_tokens: 5 }),
                          })
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                          return { ok: true }
                        })}
                      </div>
                    </div>

                    {/* Grok Section */}
                    <div className="space-y-4 pt-6">
                      <span className="text-[10px] font-black uppercase text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">Grok AI Engine (xAI)</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                          <input
                            type="text"
                            value={grokEndpoint}
                            onChange={(e) => setGrokEndpoint(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                          <input
                            type="password"
                            value={grokKey}
                            onChange={(e) => setGrokKey(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        {testApiButton("grok", async () => {
                          if (!grokKey) return { ok: false, error: "API key kosong" }
                          const res = await fetch(grokEndpoint, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${grokKey}` },
                            body: JSON.stringify({ model: "grok-1", messages: [{ role: "user", content: "Hi" }], max_tokens: 5 }),
                          })
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                          return { ok: true }
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={handleSaveApiSettings}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-6 py-3 rounded-2xl transition-all shadow-md active:scale-95"
                    >
                      Save AI Engines API Settings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: API MANAGEMENT */}
            {currentTab === "api-management" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">API Integrations Management</h2>
                  <p className="text-xs text-zinc-400 mt-1">Konfigurasi API key dan endpoint untuk layanan eksternal (harga crypto, saham, emas, dan kurs).</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* CoinGecko */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">CoinGecko API</h3>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Crypto Prices</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key (opsional)</label>
                        <input
                          type="password"
                          value={productConfig.apiCoinGeckoKey}
                          onChange={(e) => updateProductConfig({ apiCoinGeckoKey: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="Pro API key (kosongkan untuk free tier)"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
                        <input
                          type="text"
                          value={productConfig.apiCoinGeckoEndpoint}
                          onChange={(e) => updateProductConfig({ apiCoinGeckoEndpoint: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="https://api.coingecko.com/api/v3"
                        />
                      </div>
                      <div className="pt-2 border-t border-zinc-800/50">
                        {testApiButton("coingecko", async () => {
                          const url = productConfig.apiCoinGeckoKey
                            ? `${productConfig.apiCoinGeckoEndpoint}/simple/price?ids=bitcoin&vs_currencies=usd&x_cg_pro_api_key=${productConfig.apiCoinGeckoKey}`
                            : `${productConfig.apiCoinGeckoEndpoint}/simple/price?ids=bitcoin&vs_currencies=usd`
                          const res = await fetch(url)
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                          const data = await res.json()
                          if (!data?.bitcoin?.usd) return { ok: false, error: "Respons tidak valid" }
                          return { ok: true }
                        })}
                      </div>
                    </div>
                  </div>

                  {/* ExchangeRate-API */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">ExchangeRate-API</h3>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">USD → IDR Conversion</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
                        <input
                          type="password"
                          value={productConfig.apiExchangeRateKey}
                          onChange={(e) => updateProductConfig({ apiExchangeRateKey: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="exchangerate-api key"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
                        <input
                          type="text"
                          value={productConfig.apiExchangeRateEndpoint}
                          onChange={(e) => updateProductConfig({ apiExchangeRateEndpoint: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="https://v6.exchangerate-api.com/v6"
                        />
                      </div>
                      <div className="pt-2 border-t border-zinc-800/50">
                        {testApiButton("exchangerate", async () => {
                          if (!productConfig.apiExchangeRateKey) return { ok: false, error: "API key kosong" }
                          const url = `${productConfig.apiExchangeRateEndpoint}/${productConfig.apiExchangeRateKey}/latest/USD`
                          const res = await fetch(url)
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                          const data = await res.json()
                          if (data.result !== "success") return { ok: false, error: data["error-type"] || "Gagal" }
                          return { ok: true }
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Finnhub */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">Finnhub API</h3>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">US Stock Prices</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
                        <input
                          type="password"
                          value={productConfig.apiFinnhubKey}
                          onChange={(e) => updateProductConfig({ apiFinnhubKey: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="finnhub API key"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
                        <input
                          type="text"
                          value={productConfig.apiFinnhubEndpoint}
                          onChange={(e) => updateProductConfig({ apiFinnhubEndpoint: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="https://finnhub.io/api/v1"
                        />
                      </div>
                      <div className="pt-2 border-t border-zinc-800/50">
                        {testApiButton("finnhub", async () => {
                          if (!productConfig.apiFinnhubKey) return { ok: false, error: "API key kosong" }
                          const url = `${productConfig.apiFinnhubEndpoint}/quote?symbol=AAPL&token=${productConfig.apiFinnhubKey}`
                          const res = await fetch(url)
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                          const data = await res.json()
                          if (data.c === undefined || data.c === 0) return { ok: false, error: "Respons invalid (mungkin key salah/limit)" }
                          return { ok: true }
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Metals API */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">Metals API</h3>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Gold (XAU) Prices</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
                        <input
                          type="password"
                          value={productConfig.apiMetalsKey}
                          onChange={(e) => updateProductConfig({ apiMetalsKey: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="metals-api access key"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
                        <input
                          type="text"
                          value={productConfig.apiMetalsEndpoint}
                          onChange={(e) => updateProductConfig({ apiMetalsEndpoint: e.target.value })}
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                          placeholder="https://metals-api.com/api"
                        />
                      </div>
                      <div className="pt-2 border-t border-zinc-800/50">
                        {testApiButton("metals", async () => {
                          if (!productConfig.apiMetalsKey) return { ok: false, error: "API key kosong" }
                          const url = `${productConfig.apiMetalsEndpoint}/latest?access_key=${productConfig.apiMetalsKey}&base=USD&symbols=XAU`
                          const res = await fetch(url)
                          if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                          const data = await res.json()
                          if (!data.success) return { ok: false, error: data.error?.message || "API key invalid" }
                          return { ok: true }
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                  <p className="text-[10px] text-zinc-500 leading-relaxed">
                    <span className="text-amber-400 font-bold">Peringatan:</span> API key akan disimpan di localStorage dan dikirim dari browser.
                    Untuk production, gunakan backend proxy untuk melindungi API key dari eksposur publik.
                  </p>
                </div>
              </div>
            )}

            {/* TAB: FEEDBACK CENTER */}
            {currentTab === "feedback-center" && (
              <FeedbackCenter />
            )}

            {/* TAB: TESTIMONIAL CENTER */}
            {currentTab === "testimonial-center" && (
              <TestimonialCenter />
            )}

            {/* TAB: CAMPAIGNS */}
            {currentTab === "campaigns" && (
              <CampaignManager />
            )}

            {/* TAB: LANDING PAGE CMS */}
            {currentTab === "cms" && (
              <CMSPage />
            )}

            {/* TAB: ADMIN PROFILE */}
            {currentTab === "profile" && (
              <AdminProfile />
            )}

            {/* TAB: AUDIT LOGS */}
            {currentTab === "audit-logs" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider">Admin Activity Audit Logs</h2>
                  <p className="text-xs text-zinc-400 mt-1">Audit log aktivitas administrator (pembaruan flag, setel plan user, update prompt).</p>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Timeline Log Audit</span>
                    <span className="text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Compliance Ready</span>
                  </div>

                  <div className="relative border-l border-zinc-800 ml-3.5 pl-6 space-y-6 py-2">
                    {adminActivityLogs.map((log) => (
                      <div key={log.id} className="relative group text-xs">
                        {/* Dot indicator */}
                        <div className="absolute -left-9.5 top-0.5 w-3 h-3 rounded-full bg-zinc-950 border border-emerald-500 ring-4 ring-emerald-500/10 transition-all group-hover:scale-110" />
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-white">{log.action}</span>
                            <span className="text-[10px] text-zinc-550 font-bold">{log.timestamp}</span>
                          </div>
                          <p className="text-zinc-400 font-semibold leading-relaxed max-w-2xl bg-zinc-950/40 p-3.5 border border-zinc-800 rounded-2xl mt-1.5 font-mono text-[10px]">
                            {log.details}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. MODAL EDIT USER */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Manage User Subscription</h3>
                  <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">User: {editingUser.name} (@{editingUser.username})</p>
                </div>
                <button
                  onClick={() => setEditingUser(null)}
                  className="text-zinc-500 hover:text-white transition-colors outline-none font-bold text-xs"
                >
                  Tutup
                </button>
              </div>

              <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
                {/* Plan Selection */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Subscription Plan</label>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value as AdminUser["plan"])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  >
                    <option value="FREE">FREE tier (3 requests/day, 50MB storage)</option>
                    <option value="PRO">PRO plan (50 requests/day, 2GB storage)</option>
                    <option value="LIFETIME">LIFETIME plan (100 requests/day, 20GB storage)</option>
                    <option value="ENTERPRISE">ENTERPRISE plan (Unlimited, 100GB storage)</option>
                  </select>
                </div>

                {/* Status Selection */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Subscription Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AdminUser["status"])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="EXPIRED">EXPIRED</option>
                    <option value="TRIAL">TRIAL</option>
                    <option value="LIFETIME">LIFETIME</option>
                    <option value="SUSPENDED">SUSPENDED (Access Denied)</option>
                  </select>
                </div>

                {/* Expiry Date */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Expiration Date</label>
                  <input
                    type="date"
                    value={editExpiredAt}
                    onChange={(e) => setEditExpiredAt(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="pt-4 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md animate-pulse"
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="flex-1 bg-zinc-850 hover:bg-zinc-800 text-zinc-400 rounded-xl py-3 text-xs font-bold transition-all"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
