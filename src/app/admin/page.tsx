"use client"

import React, { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { useSearchParams, useRouter } from "next/navigation"
import { 
  Shield, ShieldAlert, Users, Server, Cpu, Database, 
  Activity, Lock, EyeOff, Search, ToggleLeft, ToggleRight, 
  CreditCard, CheckCircle2, AlertCircle, RefreshCw, Key, MapPin, 
  Clock, Check, Globe, HelpCircle, HardDrive
} from "lucide-react"

export default function AdminPage() {
  return (
    <React.Suspense fallback={
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold animate-pulse">Loading Admin Console...</div>
      </div>
    }>
      <AdminPageContent />
    </React.Suspense>
  )
}

function AdminPageContent() {
  const { 
    currentUser, featureFlags, setFeatureFlag, loginHistory, 
    activeSessions, aiAccessHistory, aiFeedbackLogs 
  } = useApp()
  const searchParams = useSearchParams()
  const router = useRouter()
  const currentTab = searchParams.get("tab") || "dashboard"

  const [searchQuery, setSearchQuery] = useState("")
  const [stripeKey, setStripeKey] = useState("pk_test_51Nz9S2JgK7u2Z...")
  const [webhookUrl, setWebhookUrl] = useState("https://api.nexai.os/v2/webhooks/stripe")
  const [isCopied, setIsCopied] = useState(false)
  const [systemLogs, setSystemLogs] = useState<string[]>([
    "INFO [12:05:10] NEXAI-Auth-DB cluster syncing complete.",
    "INFO [12:07:32] IPFS-Storage-Sync: Successfully distributed block hash #92819.",
    "INFO [12:09:44] Stripe-Payment-Service: Received ping from sandbox Stripe API.",
    "WARN [12:10:02] CPU load spike detected on node NEXAI-GPU-02 (82%). Auto-scaling active.",
  ])

  // Safety Gate: If user is not admin, deny access.
  if (currentUser.username !== "admin") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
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
          className="mt-6 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md"
        >
          Kembali ke Workspace &rarr;
        </button>
      </div>
    )
  }

  // Handle Stripe Key Save
  const handleStripeSave = (e: React.FormEvent) => {
    e.preventDefault()
    alert("Konfigurasi Sandbox Stripe berhasil diperbarui!")
  }

  // Copy helper
  const handleCopy = () => {
    navigator.clipboard.writeText(webhookUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  // Mock User Directory
  const mockUsers = [
    { id: "u-1", name: "Imam Ariadi", email: "imam@example.com", plan: "Pro", joined: "2026-06-01", status: "Active" },
    { id: "u-2", name: "Rian", email: "rian@example.com", plan: "Team", joined: "2026-06-05", status: "Active" },
    { id: "u-3", name: "Chelsea", email: "chelsea@example.com", plan: "Pro", joined: "2026-06-10", status: "Active" },
    { id: "u-4", name: "Ahmad", email: "ahmad@example.com", plan: "Free", joined: "2026-06-12", status: "Active" },
    { id: "u-5", name: "Siti", email: "siti@example.com", plan: "AI Premium", joined: "2026-06-15", status: "Active" },
    { id: "u-6", name: "Budi", email: "budi@example.com", plan: "Free", joined: "2026-06-18", status: "Suspended" },
  ]

  const filteredUsers = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Mock Invoices
  const mockInvoices = [
    { id: "INV-9021", user: "Imam Ariadi", plan: "Pro Plan", amount: "Rp 149.000", date: "2026-06-01", status: "Paid" },
    { id: "INV-9022", user: "Rian", plan: "Team Plan", amount: "Rp 499.000", date: "2026-06-05", status: "Paid" },
    { id: "INV-9023", user: "Chelsea", plan: "Pro Plan", amount: "Rp 149.000", date: "2026-06-10", status: "Paid" },
    { id: "INV-9024", user: "Siti", plan: "AI Premium Plan", amount: "Rp 299.000", date: "2026-06-15", status: "Paid" },
    { id: "INV-9025", user: "Budi", plan: "Pro Plan (Downgraded)", amount: "Rp 0 (Refunded)", date: "2026-06-18", status: "Refunded" },
  ]

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Shield className="w-7 h-7 text-emerald-500" />
            Admin System Control
          </h1>
          <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-1 font-semibold leading-relaxed">
            Monitor infrastruktur cloud, beban komputasi AI, serta direktori user dalam platform NEXAI OS.
          </p>
        </div>
      </div>

      {/* PRIVACY FIRST BANNER */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
            Protokol Privasi Pengguna Aktif (Privacy-First Policy)
          </h4>
          <p className="text-[11px] text-zinc-650 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
            Sebagai Administrator, Anda <span className="text-red-500 font-black">TIDAK MEMILIKI AKSES</span> untuk membaca data tugas pribadi, tabungan, wishlist, maupun catatan transaksi keuangan pengguna. Seluruh data dienkripsi end-to-end secara lokal di client browser mereka.
          </p>
        </div>
      </div>

      {/* Dynamic Tab Rendering */}
      {currentTab === "dashboard" && (
        <div className="space-y-8">
          {/* Performance Counters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <Users className="w-5 h-5 text-zinc-400" />
                <span className="text-[8px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">Sehat</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Total User Aktif</span>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">2,842</h3>
                <p className="text-[9px] text-zinc-450 mt-1">+14% dari minggu lalu</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <Cpu className="w-5 h-5 text-zinc-400" />
                <span className="text-[8px] font-black uppercase text-violet-500 bg-violet-500/10 px-1.5 py-0.5 rounded">Rata-rata</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Beban CPU Cluster AI</span>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">32.8%</h3>
                <p className="text-[9px] text-zinc-450 mt-1">12 unit nodes beroperasi</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <Database className="w-5 h-5 text-zinc-400" />
                <span className="text-[8px] font-black uppercase text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">Kapasitas</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Storage Terdistribusi</span>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">482.4 GB</h3>
                <p className="text-[9px] text-zinc-450 mt-1">Dari kapasitas cluster 1.2 TB</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <Activity className="w-5 h-5 text-zinc-400" />
                <span className="text-[8px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">99.98%</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Latensi API Gateway</span>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">14 ms</h3>
                <p className="text-[9px] text-zinc-450 mt-1">Metrik respons rata-rata global</p>
              </div>
            </div>
          </div>

          {/* SVG Health Charts & Infrastructure Log */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Grafik Beban Cluster AI (24 Jam Terakhir)</h3>
              
              <div className="h-44 flex items-end gap-2.5 pt-4 border-b border-l border-zinc-150 dark:border-zinc-800 px-2 relative">
                {[24, 38, 45, 30, 25, 42, 60, 85, 90, 72, 55, 40, 32, 28, 35, 48, 50, 42].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full group">
                    <div
                      className="w-full bg-gradient-to-t from-violet-650 to-indigo-500 group-hover:from-violet-500 group-hover:to-indigo-400 transition-all rounded-t-sm"
                      style={{ height: `${val}%` }}
                    />
                    <span className="opacity-0 group-hover:opacity-100 absolute top-0 bg-zinc-800 text-white text-[8px] px-1 py-0.5 rounded transition-all">
                      {val}%
                    </span>
                  </div>
                ))}
                <div className="absolute left-2 top-2 text-[9px] font-bold text-zinc-400">Node Cluster: NEXAI-GPU-01</div>
              </div>
            </div>

            <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Infrastruktur Status</h3>
                <div className="space-y-3 text-[10px] font-semibold text-zinc-650 dark:text-zinc-400">
                  <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                    <span>NEXAI-Auth-DB</span>
                    <span className="text-emerald-500 font-bold">OPERASIONAL</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                    <span>Stripe-Payment-Service</span>
                    <span className="text-emerald-500 font-bold">OPERASIONAL</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                    <span>NEXAI-Inference-Node-1</span>
                    <span className="text-emerald-500 font-bold">OPERASIONAL</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                    <span>IPFS-Storage-Sync</span>
                    <span className="text-emerald-500 font-bold">OPERASIONAL</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-850 text-center">
                <span className="text-[9px] text-zinc-400">Status Server diperbarui secara live</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentTab === "users" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Direktori Pengguna Terdaftar ({mockUsers.length})</h3>
            
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Cari user berdasarkan nama/email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold outline-none transition-colors dark:text-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-405 font-black uppercase text-[10px] tracking-wider pb-3">
                  <th className="pb-3">Nama Lengkap</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Subscription</th>
                  <th className="pb-3">Catatan Finansial</th>
                  <th className="pb-3">Tasks / Projects</th>
                  <th className="pb-3">Tanggal Gabung</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-350">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors">
                    <td className="py-3.5 text-zinc-900 dark:text-white font-bold">{u.name}</td>
                    <td className="py-3.5 text-zinc-550 dark:text-zinc-450">{u.email}</td>
                    <td className="py-3.5">
                      <span className="bg-violet-500/10 border border-violet-500/20 text-violet-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide">
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3.5 text-zinc-400">
                      <div className="flex items-center gap-1.5" title="Data Finansial Terenkripsi Lokal & Terkunci">
                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                        <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="text-[10px] font-black text-zinc-500">TERLINDUNGI</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-zinc-400">
                      <div className="flex items-center gap-1.5" title="Data Tugas & Proyek Terkunci">
                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                        <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="text-[10px] font-black text-zinc-500">TERLINDUNGI</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-zinc-550 dark:text-zinc-450">{u.joined}</td>
                    <td className="py-3.5 text-right">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide ${
                        u.status === "Active" 
                          ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" 
                          : "bg-red-500/10 border border-red-500/20 text-red-500"
                      }`}>
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {currentTab === "subscriptions" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Statistik Rencana Berlangganan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Free Tier Users</span>
                <h4 className="text-lg font-black text-zinc-800 dark:text-white mt-1">1,248</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Akses basic tanpa kolaborasi</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-violet-400">Pro Plan Users</span>
                <h4 className="text-lg font-black text-violet-600 dark:text-violet-400 mt-1">1,094</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Rp 149k/bln, modul lengkap & cloud sync</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-emerald-400">AI Premium Plan Users</span>
                <h4 className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">500</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Rp 299k/bln, asisten AI super & roadmap generator</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Skema Harga & Fitur Tier</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[9px] pb-2">
                    <th className="pb-2">Nama Tier</th>
                    <th className="pb-2">Biaya</th>
                    <th className="pb-2">AI Capabilities</th>
                    <th className="pb-2">Team Limit</th>
                    <th className="pb-2">Penyimpanan Cloud</th>
                    <th className="pb-2 text-right">Status Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-350">
                  <tr>
                    <td className="py-3 font-bold text-zinc-800 dark:text-white">Free Basic</td>
                    <td className="py-3">Rp 0</td>
                    <td className="py-3 text-zinc-400">Terbatas (10 prompt/hari)</td>
                    <td className="py-3">1 Workspace (Maks 2 anggota)</td>
                    <td className="py-3">50 MB</td>
                    <td className="py-3 text-right text-emerald-500">Aktif</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-zinc-800 dark:text-white">Pro Developer</td>
                    <td className="py-3">Rp 149.000 / bln</td>
                    <td className="py-3">Menengah (150 prompt/hari)</td>
                    <td className="py-3">5 Workspace (Maks 10 anggota)</td>
                    <td className="py-3">2 GB</td>
                    <td className="py-3 text-right text-emerald-500">Aktif</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-zinc-800 dark:text-white">AI Premium Business</td>
                    <td className="py-3">Rp 299.000 / bln</td>
                    <td className="py-3 font-bold text-violet-500">Tanpa Batas (Unlimited)</td>
                    <td className="py-3">Maks 50 Workspace (Anggota Tanpa Batas)</td>
                    <td className="py-3">20 GB</td>
                    <td className="py-3 text-right text-emerald-500">Aktif</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {currentTab === "billing" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Log Transaksi & Invoice Tagihan</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-150 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[9px] pb-2">
                  <th className="pb-2">ID Invoice</th>
                  <th className="pb-2">Pelanggan</th>
                  <th className="pb-2">Produk/Paket</th>
                  <th className="pb-2">Nominal</th>
                  <th className="pb-2">Tanggal Bayar</th>
                  <th className="pb-2 text-right">Status Pembayaran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-305">
                {mockInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 font-bold text-zinc-800 dark:text-white">{inv.id}</td>
                    <td className="py-3">{inv.user}</td>
                    <td className="py-3">
                      <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded text-[10px]">
                        {inv.plan}
                      </span>
                    </td>
                    <td className="py-3 font-bold">{inv.amount}</td>
                    <td className="py-3 text-zinc-500">{inv.date}</td>
                    <td className="py-3 text-right">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide ${
                        inv.status === "Paid" 
                          ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" 
                          : "bg-red-500/10 border border-red-500/20 text-red-500"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {currentTab === "payment-gateway" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Sandbox Stripe Gateway</h3>
            <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
              Integrasi pembayaran global untuk meng-unlock premium plan secara otomatis melalui Stripe API webhook.
            </p>
          </div>

          <form onSubmit={handleStripeSave} className="space-y-4 max-w-xl">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Stripe Public Test Key</label>
              <input
                type="text"
                value={stripeKey}
                onChange={(e) => setStripeKey(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-250 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500/40 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Webhook Endpoint (Test)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={webhookUrl}
                  className="flex-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-850 rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-500 outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 px-4 rounded-xl text-xs font-bold transition-all"
                >
                  {isCopied ? "Tersalin!" : "Salin Link"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-5 py-2.5 text-xs font-bold transition-all shadow-md"
            >
              Simpan Konfigurasi Sandbox
            </button>
          </form>
        </div>
      )}

      {currentTab === "feature-flags" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Feature Flags & System Toggles</h3>
            <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
              Aktifkan atau nonaktifkan fitur di tingkat sistem untuk memfasilitasi Canary Release, pemeliharaan darurat, atau A/B Testing.
            </p>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-850">
            {[
              { flag: "ENABLE_BILLING" as const, name: "Aktifkan Transaksi Billing", desc: "Mengizinkan pembayaran real-time melintasi Stripe webhook sandbox." },
              { flag: "ENABLE_PAYMENT_GATEWAY" as const, name: "Aktifkan Integrasi Stripe Payment Gateway", desc: "Menghubungkan aplikasi ke API Stripe sandbox." },
              { flag: "ENABLE_PREMIUM_FEATURES" as const, name: "Aktifkan Fitur Premium Developer", desc: "Membuka modul investasi premium, tim workspace, dan roadmap AI." },
              { flag: "ENABLE_TEAMS" as const, name: "Aktifkan Fitur Teams Workspace", desc: "Mengaktifkan kolaborasi tugas multi-user dan proyek tim." },
              { flag: "ENABLE_AI_PREMIUM" as const, name: "Aktifkan AI Premium Inferecing Node", desc: "Mengaktifkan model cerdas NEXAI v2 roadmap generator." },
            ].map((f) => (
              <div key={f.flag} className="flex items-center justify-between py-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{f.name}</h4>
                  <p className="text-[10px] text-zinc-450 mt-0.5 font-semibold">{f.desc}</p>
                </div>
                <button
                  onClick={() => setFeatureFlag(f.flag, !featureFlags[f.flag])}
                  className="text-zinc-500 hover:text-zinc-850 dark:hover:text-white transition-colors"
                >
                  {featureFlags[f.flag] ? (
                    <ToggleRight className="w-9 h-9 text-emerald-500" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-zinc-300 dark:text-zinc-700" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === "ai-usage" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white">AI Inference Nodes status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Total API Token Calls</span>
                <h4 className="text-lg font-black text-zinc-800 dark:text-white mt-1">1.48M</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Konsumsi akumulasi bulan ini</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Node Active Load</span>
                <h4 className="text-lg font-black text-zinc-800 dark:text-white mt-1">42.5%</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Load terbagi rata di 3 cluster</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-zinc-400">AI Latency (Avg)</span>
                <h4 className="text-lg font-black text-zinc-800 dark:text-white mt-1">820 ms</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Respons time inference server</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] uppercase font-bold text-zinc-400">Dataset Feedback Logs</span>
                <h4 className="text-lg font-black text-violet-650 dark:text-violet-450 mt-1">{aiFeedbackLogs.length} logs</h4>
                <p className="text-[9px] text-zinc-405 mt-0.5">Koreksi pengguna tersimpan</p>
              </div>
            </div>
          </div>

          {/* AI ACCESS HISTORY */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Log Akses Engine Kecerdasan AI</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[9px] pb-2">
                    <th className="pb-2">Waktu Akses</th>
                    <th className="pb-2">Aksi / Capability</th>
                    <th className="pb-2">Cakupan Data Terbaca</th>
                    <th className="pb-2 text-right">Status Response</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-350">
                  {aiAccessHistory.map((ai) => (
                    <tr key={ai.id}>
                      <td className="py-3 text-zinc-550 dark:text-zinc-450">{ai.timestamp}</td>
                      <td className="py-3 font-bold text-zinc-800 dark:text-white">{ai.action}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ai.accessedData.map((d, i) => (
                            <span key={i} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 px-1.5 py-0.2 rounded text-[9px] text-zinc-550 dark:text-zinc-400">
                              {d}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 text-emerald-500 font-bold text-right">SUCCESS</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI FEEDBACK DATASET LOGS */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Dataset Umpan Balik Perbaikan AI (AI Learning)</h3>
            <div className="space-y-4">
              {aiFeedbackLogs.length === 0 ? (
                <div className="text-center py-8 text-zinc-400 text-[10px] font-bold">
                  Belum ada data feedback dataset tersimpan. Coba revisi saran AI pada menu Tasks/Goals/Wishlist.
                </div>
              ) : (
                aiFeedbackLogs.map((fb) => (
                  <div key={fb.id} className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-205 dark:border-zinc-850 rounded-2xl text-[10px] font-semibold space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-200/40 dark:border-zinc-850 pb-2">
                      <span className="bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded uppercase font-black tracking-wide text-[8px]">
                        {fb.promptType}
                      </span>
                      <span className="text-zinc-400">{fb.timestamp}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-red-500 font-black">Original Output:</span>
                        <pre className="p-3 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl max-h-32 overflow-y-auto text-[9px] font-mono text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                          {typeof fb.originalOutput === "string" ? fb.originalOutput : JSON.stringify(fb.originalOutput, null, 2)}
                        </pre>
                      </div>
                      <div className="space-y-1">
                        <span className="text-emerald-500 font-black">User Revised Output:</span>
                        <pre className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl max-h-32 overflow-y-auto text-[9px] font-mono text-emerald-600 dark:text-emerald-400 whitespace-pre-wrap">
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

      {currentTab === "system-health" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Konsol Log Infrastruktur & Node Cloud</h3>
            <div className="bg-zinc-950 p-4 rounded-2xl font-mono text-[9px] text-zinc-400 space-y-1.5 max-h-60 overflow-y-auto">
              {systemLogs.map((log, idx) => (
                <div key={idx} className={log.includes("WARN") ? "text-amber-500" : log.includes("ERROR") ? "text-red-500" : "text-emerald-400"}>
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Alokasi Hardware Node</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-semibold">
                  <span className="text-zinc-500">Database Read Latency</span>
                  <span className="font-bold text-emerald-500">0.42 ms</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[12%]" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-semibold">
                  <span className="text-zinc-500">Node Storage Allocated</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">40.2%</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-violet-650 h-full w-[40.2%]" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-semibold">
                  <span className="text-zinc-500">IPFS Sync Speed</span>
                  <span className="font-bold text-emerald-500">142 MB/s</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[78%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentTab === "analytics" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Sesi login Terverifikasi Aktif</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-150 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[9px] pb-2">
                    <th className="pb-2">Perangkat / Device</th>
                    <th className="pb-2">Lokasi Terdeteksi</th>
                    <th className="pb-2">Alamat IP</th>
                    <th className="pb-2 text-right">Tanggal Masuk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-350">
                  {activeSessions.map((sess) => (
                    <tr key={sess.id}>
                      <td className="py-3 font-bold text-zinc-800 dark:text-white">{sess.device}</td>
                      <td className="py-3 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{sess.location}</span>
                      </td>
                      <td className="py-3 font-mono">{sess.ipAddress}</td>
                      <td className="py-3 text-right text-zinc-500">{sess.startedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Riwayat Autentikasi Pengguna</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-155 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[9px] pb-2">
                    <th className="pb-2">ID Log</th>
                    <th className="pb-2">Waktu</th>
                    <th className="pb-2">Alamat IP</th>
                    <th className="pb-2">Device</th>
                    <th className="pb-2">Lokasi</th>
                    <th className="pb-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-355">
                  {loginHistory.map((lh) => (
                    <tr key={lh.id}>
                      <td className="py-3 font-bold">{lh.id}</td>
                      <td className="py-3 text-zinc-500">{lh.timestamp}</td>
                      <td className="py-3 font-mono">{lh.ipAddress}</td>
                      <td className="py-3 text-zinc-600 dark:text-zinc-400">{lh.device}</td>
                      <td className="py-3">{lh.location}</td>
                      <td className="py-3 text-emerald-500 font-bold text-right">{lh.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
