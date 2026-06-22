"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Shield, ShieldCheck, Lock, Eye, EyeOff, Database,
  Server, Check, X, ChevronDown, ChevronRight,
  FileText,
  Users, Brain, BarChart3, TrendingUp,
  ChevronLeft, ListTodo, Target, Gift, User
} from "lucide-react"
import Link from "next/link"

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
}

export default function TrustCenterPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null)
  const [activeSection, setActiveSection] = useState("overview")

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "data-works", label: "How Your Data Works" },
    { id: "encryption", label: "End-to-End Encryption" },
    { id: "admin-can-see", label: "What Admin Can See" },
    { id: "ai-access", label: "What AI Can Access" },
    { id: "database", label: "Database Transparency" },
    { id: "data-flow", label: "Data Flow" },
    { id: "comparison", label: "Privacy Comparison" },
    { id: "ai-transparency", label: "AI Transparency" },
    { id: "faq", label: "FAQ" },
    { id: "trust-score", label: "Trust Score" },
  ]

  const faqs = [
    {
      q: "Apakah Admin Bisa Membaca Catatan Saya?",
      a: "Tidak. Administrator NEXAI tidak memiliki akses untuk membaca catatan pribadi, target hidup, pengeluaran, wishlist, catatan perjalanan, kenangan, isi tugas, atau isi proyek Anda. Semua data pribadi dienkripsi sebelum disimpan, dan admin hanya memiliki kunci untuk melihat data agregat (jumlah pengguna, statistik sistem)."
    },
    {
      q: "Apakah AI Selalu Membaca Data Saya?",
      a: "Tidak. AI hanya dapat mengakses data Anda jika Anda memberikan izin secara eksplisit melalui pengaturan privasi. Anda dapat mengaktifkan atau menonaktifkan akses AI untuk setiap modul (tugas, keuangan, target, wishlist) kapan saja. Jika izin dimatikan, AI tidak dapat mengakses data tersebut."
    },
    {
      q: "Apa Yang Terjadi Jika Saya Menonaktifkan AI?",
      a: "Jika Anda menonaktifkan AI untuk modul tertentu, AI tidak akan dapat membaca, menganalisis, atau memberikan rekomendasi untuk data di modul tersebut. Semua data Anda tetap tersimpan dengan aman dan Anda tetap dapat menggunakan fitur lain secara normal."
    },
    {
      q: "Bagaimana Data Saya Disimpan?",
      a: "Data Anda dienkripsi (dikunci) sebelum disimpan ke database. Enkripsi menggunakan standar industri yang sama dengan yang digunakan oleh aplikasi perbankan. Data yang terenkripsi tidak dapat dibaca oleh siapa pun tanpa kunci dekripsi yang hanya Anda miliki."
    },
    {
      q: "Bisakah Saya Menghapus Data Saya?",
      a: "Ya, Anda dapat menghapus data Anda kapan saja. Data yang dihapus akan dihilangkan secara permanen dari database NEXAI. Kami tidak menyimpan salinan data pribadi setelah Anda menghapusnya."
    },
    {
      q: "Apakah Data Saya Dijual ke Pihak Ketiga?",
      a: "Tidak. NEXAI tidak pernah menjual data pengguna kepada pihak ketiga. Kami merancang NEXAI dengan prinsip Privacy First — data Anda adalah milik Anda, bukan komoditas."
    },
  ]

  const trustMetrics = {
    privacyProtection: 98,
    encryptionStatus: 100,
    aiPermissions: 85,
    backupStatus: 95,
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-600/5 via-zinc-50 to-emerald-600/5 dark:from-violet-950/20 dark:via-zinc-950 dark:to-emerald-950/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 mb-8 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Kembali ke Beranda
          </Link>
          <div className="max-w-3xl">
            <div className="w-14 h-14 rounded-2xl bg-violet-500/10 text-violet-500 flex items-center justify-center mb-6 shadow-lg shadow-violet-500/5">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              Trust Center
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mt-4 leading-relaxed max-w-2xl font-semibold">
              NEXAI dirancang dengan prinsip <span className="text-violet-600 dark:text-violet-400">Privacy First</span>.
              Data Anda adalah milik Anda. Kami tidak menjual data,
              tidak memberikan akses data pribadi kepada administrator,
              dan memastikan data Anda tetap aman dan pribadi.
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Section Nav */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex gap-2">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all outline-none ${
                activeSection === s.id
                  ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-16">

        {/* OVERVIEW */}
        {activeSection === "overview" && (
          <motion.div {...fadeIn} className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Shield, label: "Privacy Protection", value: `${trustMetrics.privacyProtection}%`, color: "text-violet-500", bg: "bg-violet-500/10" },
                { icon: Lock, label: "Encryption Status", value: `${trustMetrics.encryptionStatus}%`, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { icon: Brain, label: "AI Permissions", value: `${trustMetrics.aiPermissions}%`, color: "text-blue-500", bg: "bg-blue-500/10" },
                { icon: Server, label: "Backup Status", value: `${trustMetrics.backupStatus}%`, color: "text-amber-500", bg: "bg-amber-500/10" },
              ].map((item) => (
                <div key={item.label} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3 shadow-sm">
                  <div className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">{item.label}</p>
                    <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-0.5">{item.value}</h3>
                  </div>
                  <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: item.value, backgroundColor: item.color === 'text-violet-500' ? '#8b5cf6' : item.color === 'text-emerald-500' ? '#10b981' : item.color === 'text-blue-500' ? '#3b82f6' : '#f59e0b' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500/10 to-emerald-500/10 flex items-center justify-center mx-auto">
                <Shield className="w-8 h-8 text-violet-600 dark:text-violet-400" />
              </div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">NEXAI Trust Philosophy</h2>
              <div className="max-w-2xl mx-auto space-y-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <p>NEXAI tidak menjual data pengguna. NEXAI tidak memberikan akses data pribadi kepada administrator. NEXAI dirancang dengan prinsip <strong>Privacy First</strong>, <strong>AI Powered</strong>, <strong>User Owned Data</strong>.</p>
                <p>Setiap fitur baru harus memperkuat filosofi tersebut. Kepercayaan Anda adalah prioritas utama kami.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* HOW YOUR DATA WORKS */}
        {activeSection === "data-works" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">How Your Data Works</h2>
              <p className="text-sm text-zinc-500 mt-2">Langkah sederhana bagaimana data Anda diproses di NEXAI.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { step: 1, icon: FileText, title: "User Membuat Data", desc: "Task, Goal, Travel, Finance, Wishlist, Notes", color: "text-violet-500", bg: "bg-violet-500/10" },
                { step: 2, icon: Lock, title: "Data Dienkripsi", desc: "Data dikunci dengan standar enkripsi industri perbankan", color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { step: 3, icon: Database, title: "Data Disimpan", desc: "Data tersimpan aman di database lokal & terenkripsi", color: "text-blue-500", bg: "bg-blue-500/10" },
                { step: 4, icon: Eye, title: "Hanya Anda yang Bisa Membaca", desc: "Data hanya dapat dibaca oleh Anda — bukan admin", color: "text-amber-500", bg: "bg-amber-500/10" },
              ].map((item) => (
                <div key={item.step} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4 relative">
                  <div className="text-[10px] font-black text-zinc-400 uppercase tracking-wider">Langkah {item.step}</div>
                  <div className={`w-12 h-12 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* END-TO-END ENCRYPTION */}
        {activeSection === "encryption" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">End-to-End Encryption</h2>
              <p className="text-sm text-zinc-500 mt-2">Dijelaskan dengan bahasa sederhana.</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Lock className="w-8 h-8" />
              </div>
              <p className="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-semibold max-w-3xl">
                Data Anda <strong className="text-emerald-600 dark:text-emerald-400">dikunci sebelum disimpan</strong>.
                Administrator NEXAI <strong className="text-red-500">tidak memiliki kunci</strong> untuk membuka data pribadi Anda.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-500">
                    <Check className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-wider">Yang Dienkripsi</span>
                  </div>
                  <ul className="space-y-2">
                    {["Catatan pribadi", "Target hidup", "Pengeluaran", "Wishlist", "Catatan perjalanan", "Isi tugas & proyek"].map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 font-semibold">
                        <Lock className="w-3 h-3 text-emerald-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-amber-500">
                    <EyeOff className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-wider">Tidak Bisa Dibaca Admin</span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 font-semibold leading-relaxed">
                    Data Anda dienkripsi dengan standar yang sama dengan aplikasi perbankan digital. Bahkan jika database diretas, data Anda tetap aman karena hanya Anda yang memiliki kunci dekripsi.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* WHAT ADMIN CAN SEE */}
        {activeSection === "admin-can-see" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">What Admin Can See</h2>
              <p className="text-sm text-zinc-500 mt-2">Transparansi penuh tentang akses administrator.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">Administrator Dapat Melihat</h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Jumlah pengguna",
                    "Paket langganan",
                    "Penggunaan AI",
                    "Statistik sistem",
                    "Aktivitas produk secara agregat",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300 font-semibold">
                      <div className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                    <X className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">Administrator Tidak Dapat Melihat</h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Catatan pribadi",
                    "Target hidup",
                    "Pengeluaran",
                    "Wishlist",
                    "Catatan perjalanan",
                    "Kenangan",
                    "Isi tugas",
                    "Isi proyek",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300 font-semibold">
                      <div className="w-5 h-5 rounded bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* WHAT AI CAN ACCESS */}
        {activeSection === "ai-access" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">What AI Can Access</h2>
              <p className="text-sm text-zinc-500 mt-2">AI hanya dapat mengakses data jika Anda memberikan izin.</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-4 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                <Brain className="w-8 h-8 text-amber-500 shrink-0" />
                <p className="text-sm text-zinc-700 dark:text-zinc-300 font-semibold leading-relaxed">
                  AI hanya dapat mengakses data jika pengguna memberikan izin melalui pengaturan privasi.
                  Jika izin dimatikan, AI tidak dapat mengakses data tersebut.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Izinkan AI Membantu Menyusun Tugas", enabled: true },
                  { label: "Izinkan AI Membantu Menganalisis Keuangan", enabled: true },
                  { label: "Izinkan AI Membantu Menyusun Target", enabled: true },
                  { label: "Izinkan AI Membantu Menganalisis Wishlist", enabled: false },
                ].map((perm) => (
                  <div key={perm.label} className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className={`w-5 h-5 rounded flex items-center justify-center ${perm.enabled ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'}`}>
                      {perm.enabled ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{perm.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* DATABASE TRANSPARENCY */}
        {activeSection === "database" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Database Transparency</h2>
              <p className="text-sm text-zinc-500 mt-2">Apa yang Disimpan di Database?</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-emerald-500" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Disimpan di Database</h3>
                </div>
                <div className="space-y-3">
                  {["User ID", "Email", "Subscription Plan", "Encrypted Data", "Settings"].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                      <Database className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                  <EyeOff className="w-5 h-5 text-red-500" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Bukan yang Disimpan</h3>
                </div>
                <div className="space-y-3">
                  {["Task Asli", "Goal Asli", "Catatan Asli", "Pengeluaran Asli"].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 bg-red-500/5 border border-red-500/10 rounded-xl">
                      <X className="w-4 h-4 text-red-500 shrink-0" />
                      <span className="text-xs font-bold text-zinc-500 line-through">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* DATA FLOW */}
        {activeSection === "data-flow" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Data Flow Visualization</h2>
              <p className="text-sm text-zinc-500 mt-2">Diagram visual alur data Anda di NEXAI.</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-10">
              {/* Standard Flow */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-500">Standar Data Flow</h3>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {[
                    { icon: User, label: "User", color: "text-violet-500", bg: "bg-violet-500/10" },
                    { icon: Lock, label: "Encrypt", color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { icon: Database, label: "Database", color: "text-blue-500", bg: "bg-blue-500/10" },
                    { icon: Lock, label: "Encrypted Data", color: "text-amber-500", bg: "bg-amber-500/10", last: true },
                  ].map((item, i) => (
                    <React.Fragment key={`std-${i}`}>
                      <div className={`flex flex-col items-center gap-2 p-4 ${item.bg} rounded-2xl border border-zinc-200 dark:border-zinc-800`}
                        key={item.label}>
                        <item.icon className={`w-6 h-6 ${item.color}`} />
                        <span className={`text-[10px] font-black uppercase tracking-wider ${item.color}`}>{item.label}</span>
                      </div>
                      {!item.last && <ChevronRight className="w-5 h-5 text-zinc-400 hidden sm:block" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* AI Flow */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-500">Saat AI Digunakan</h3>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {[
                    { icon: User, label: "User", color: "text-violet-500", bg: "bg-violet-500/10" },
                    { icon: Check, label: "Grant Permission", color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { icon: Brain, label: "AI Analysis", color: "text-blue-500", bg: "bg-blue-500/10" },
                    { icon: BarChart3, label: "Result", color: "text-amber-500", bg: "bg-amber-500/10" },
                    { icon: User, label: "User", color: "text-violet-500", bg: "bg-violet-500/10", last: true },
                  ].map((item, i) => (
                    <React.Fragment key={`ai-${i}`}>
                      <div className={`flex flex-col items-center gap-2 p-4 ${item.bg} rounded-2xl border border-zinc-200 dark:border-zinc-800`}
                        key={item.label}>
                        <item.icon className={`w-6 h-6 ${item.color}`} />
                        <span className={`text-[10px] font-black uppercase tracking-wider ${item.color}`}>{item.label}</span>
                      </div>
                      {!item.last && <ChevronRight className="w-5 h-5 text-zinc-400 hidden sm:block" />}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-xs text-zinc-500 text-center font-semibold mt-4">
                  AI Analysis hanya terjadi jika pengguna memberikan izin. Hasil analisis dikembalikan ke pengguna, tidak disimpan atau dibagikan.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* PRIVACY COMPARISON */}
        {activeSection === "comparison" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Privacy Comparison</h2>
              <p className="text-sm text-zinc-500 mt-2">Bagaimana NEXAI berbeda dari aplikasi tradisional.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-black text-red-500 flex items-center gap-2">
                  <X className="w-5 h-5" />
                  Aplikasi Tradisional
                </h3>
                <div className="flex flex-col items-center gap-3 py-8">
                  <Users className="w-12 h-12 text-zinc-300" />
                  <span className="text-sm font-bold text-zinc-400">Admin Bisa Membaca Data</span>
                  <div className="w-full h-2 bg-red-200 dark:bg-red-900/30 rounded-full mt-2">
                    <div className="h-full w-full bg-red-500 rounded-full" />
                  </div>
                  <p className="text-xs text-zinc-500 text-center font-semibold mt-2">
                    Administrator memiliki akses penuh ke data pribadi pengguna. Data sering digunakan untuk iklan atau dijual ke pihak ketiga.
                  </p>
                </div>
              </div>
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-black text-emerald-500 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  NEXAI
                </h3>
                <div className="flex flex-col items-center gap-3 py-8">
                  <Shield className="w-12 h-12 text-emerald-500" />
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Admin Tidak Bisa Membaca Data Pribadi</span>
                  <div className="w-full h-2 bg-emerald-200 dark:bg-emerald-900/30 rounded-full mt-2">
                    <div className="h-full w-0 bg-emerald-500 rounded-full" />
                  </div>
                  <p className="text-xs text-zinc-500 text-center font-semibold mt-2">
                    Data pribadi dienkripsi dan hanya Anda yang memiliki kunci. Administrator hanya melihat data agregat dan statistik sistem.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* AI TRANSPARENCY */}
        {activeSection === "ai-transparency" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">AI Transparency Center</h2>
              <p className="text-sm text-zinc-500 mt-2">Bagaimana AI Bekerja di NEXAI.</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm space-y-6">
              {[
                { icon: ListTodo, label: "Task Breakdown", data: "Tasks", provider: "Gemini", status: "Allowed" },
                { icon: TrendingUp, label: "Finance Analysis", data: "Transactions", provider: "Gemini", status: "Allowed" },
                { icon: Target, label: "Goal Roadmap", data: "Goals", provider: "Gemini", status: "Allowed" },
                { icon: Gift, label: "Wishlist Planner", data: "Wishlist", provider: "Gemini", status: "Disallowed" },
              ].map((feature) => (
                <div key={feature.label} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <feature.icon className="w-5 h-5 text-violet-500" />
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-white">{feature.label}</p>
                      <p className="text-[10px] text-zinc-500 font-semibold">Data Digunakan: {feature.data}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-bold">
                    <span className="text-zinc-400">Provider: {feature.provider}</span>
                    <span className={`px-2 py-0.5 rounded ${
                      feature.status === "Allowed"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                    }`}>
                      {feature.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* FAQ */}
        {activeSection === "faq" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Trust FAQ</h2>
              <p className="text-sm text-zinc-500 mt-2">Pertanyaan yang sering diajukan tentang privasi dan keamanan.</p>
            </div>
            <div className="space-y-3 max-w-3xl">
              {faqs.map((faq, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left outline-none"
                  >
                    <span className="text-sm font-bold text-zinc-900 dark:text-white pr-4">{faq.q}</span>
                    {activeFaq === idx ? (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                  </button>
                  <AnimatePresence>
                    {activeFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 border-t border-zinc-200 dark:border-zinc-800 pt-4">
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-semibold">{faq.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TRUST SCORE DASHBOARD */}
        {activeSection === "trust-score" && (
          <motion.div {...fadeIn} className="space-y-8">
            <div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Trust Score Dashboard</h2>
              <p className="text-sm text-zinc-500 mt-2">Visual sederhana status keamanan akun Anda.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { icon: Shield, label: "Privacy Protection", value: 98, color: "bg-violet-500", textColor: "text-violet-500" },
                { icon: Lock, label: "Encryption Status", value: 100, color: "bg-emerald-500", textColor: "text-emerald-500" },
                { icon: Brain, label: "AI Permissions", value: 85, color: "bg-blue-500", textColor: "text-blue-500" },
                { icon: Server, label: "Backup Status", value: 95, color: "bg-amber-500", textColor: "text-amber-500" },
              ].map((item) => (
                <div key={item.label} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl ${item.color.replace('bg-', 'bg-')}/10 ${item.textColor} flex items-center justify-center`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    <span className="text-2xl font-black text-zinc-900 dark:text-white">{item.value}%</span>
                  </div>
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white">{item.label}</h3>
                  <div className="h-2.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm text-center">
              <p className="text-sm text-zinc-500 font-semibold">
                Trust Score Anda: <span className="text-2xl font-black text-emerald-500">94.5%</span>
              </p>
              <p className="text-xs text-zinc-400 mt-2">Data Anda aman dan terlindungi dengan standar keamanan tertinggi.</p>
            </div>
          </motion.div>
        )}

        {/* Footer note */}
        <div className="text-center py-8 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-center gap-2 text-xs text-zinc-500 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            NEXAI — Privacy First. AI Powered. User Owned Data.
          </div>
        </div>
      </div>
    </div>
  )
}
