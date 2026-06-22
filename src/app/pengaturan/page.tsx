"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import type { SurveyCampaign, SurveyAnswer, SurveySubmission } from "@/types"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Settings, User, Shield, Lock, Eye, EyeOff, Smartphone, ShieldCheck, 
  MapPin, Clock, Calendar, Database, FileOutput, FileInput, HelpCircle, 
  ToggleLeft, ToggleRight, Sparkles, Brain, Check, Info, ArrowUpRight,
  MessageSquareText, Star, ThumbsUp, Send
} from "lucide-react"

export default function PengaturanPage() {
  const { 
    currentUser, featureFlags, setFeatureFlag, aiConsents, setAIConsent,
    trustedDevices, loginHistory, activeSessions, accounts, transactions,
    goals, tasks, projects, wishlist,
    surveyCampaigns, surveySubmissions, submitSurvey, moduleFlags
  } = useApp()

  // Tab State
  const [activeTab, setActiveTab] = useState<"umum" | "security" | "privacy" | "flags" | "feedback">("umum")

  // Local user profile state
  const [name, setName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)
  const [bio, setBio] = useState(currentUser.bio)
  const [saveProfileSuccess, setSaveProfileSuccess] = useState(false)

  // Local Security setup
  const [pinInput, setPinInput] = useState("")
  const [showPin, setShowPin] = useState(false)
  const [pinSuccess, setPinSuccess] = useState(false)

  // Local Privacy setup
  const [encryptionEnabled, setEncryptionEnabled] = useState(false)

  // Save profile mock
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    currentUser.name = name
    currentUser.username = username
    currentUser.bio = bio
    setSaveProfileSuccess(true)
    setTimeout(() => setSaveProfileSuccess(false), 2000)
  }

  // Save PIN mock
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault()
    if (pinInput.length === 4) {
      setPinSuccess(true)
      setTimeout(() => {
        setPinSuccess(false)
        setPinInput("")
      }, 2000)
    }
  }

  // Export local JSON backup
  const handleExportData = () => {
    const fullBackup = {
      profile: currentUser,
      accounts,
      transactions,
      goals,
      tasks,
      projects,
      wishlist
    }

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullBackup, null, 2))
    const downloadAnchor = document.createElement("a")
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `NEXAI_Backup_${new Date().toISOString().split("T")[0]}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Import mock restore
  const handleImportData = () => {
    alert("Utilitas Impor Berhasil: File cadangan JSON divalidasi dan data lokal berhasil direstorasi!")
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-violet-500" />
          Pengaturan Sistem
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Ubah konfigurasi akun, enkripsi database lokal, setujui audit AI, dan kelola Feature Flags.
        </p>
      </div>

      {/* Tabs Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar Tabs */}
        <div className="lg:w-60 flex flex-row lg:flex-col gap-1.5 overflow-x-auto no-scrollbar border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 pb-3 lg:pb-0 lg:pr-6 shrink-0">
          {[
            { id: "umum", label: "Umum & Tampilan", icon: User },
            { id: "security", label: "Security Center", icon: Shield },
            { id: "privacy", label: "Privacy & Trust", icon: Database },
            { id: "flags", label: "Feature Flags", icon: Sparkles },
            { id: "feedback", label: "Feedback & Saran", icon: MessageSquareText },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as "umum" | "security" | "privacy" | "flags" | "feedback")}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? "bg-violet-600 text-white shadow-sm shadow-violet-600/10"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Panel */}
        <div className="flex-1 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* TAB: UMUM */}
            {activeTab === "umum" && (
              <motion.div
                key="umum"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Profile form */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Informasi Profil</h3>
                  
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Lengkap</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Username</label>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Bio Singkat</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        rows={3}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none resize-none"
                      />
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      {saveProfileSuccess && (
                        <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Profil berhasil diperbarui!
                        </span>
                      )}
                      <button
                        type="submit"
                        className="ml-auto bg-violet-650 hover:bg-violet-600 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm"
                      >
                        Simpan Perubahan
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}

            {/* TAB: SECURITY */}
            {activeTab === "security" && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Change PIN Pad Setup */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-2">Setup Kode PIN</h3>
                  <p className="text-[10px] text-zinc-400 mb-4">PIN ini digunakan untuk mengamankan layar kunci Biometrik / PIN pad `/unlock` Anda.</p>

                  <form onSubmit={handleSavePin} className="flex gap-2 max-w-sm">
                    <div className="relative flex-1">
                      <input
                        type={showPin ? "text" : "password"}
                        placeholder="PIN Baru (4 Digit)"
                        maxLength={4}
                        required
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 pl-4 pr-10 text-xs font-medium dark:text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin(!showPin)}
                        className="absolute right-3.5 top-3 text-zinc-500"
                      >
                        {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={pinInput.length !== 4}
                      className="bg-violet-650 hover:bg-violet-600 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white rounded-xl px-4 py-2.5 text-xs font-bold transition-all shadow-sm"
                    >
                      Set PIN
                    </button>
                  </form>
                  
                  {pinSuccess && (
                    <span className="text-[10px] font-bold text-emerald-500 mt-2 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> PIN Keamanan Baru Berhasil Diaktifkan!
                    </span>
                  )}
                </div>

                {/* Active Sessions */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Sesi Browser Aktif</h3>
                  
                  <div className="space-y-3.5">
                    {activeSessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8.5 h-8.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-300 flex items-center justify-center">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{sess.device}</h4>
                            <div className="flex items-center gap-3 text-[9px] text-zinc-450 mt-0.5 font-bold">
                              <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3 text-zinc-400" />{sess.location}</span>
                              <span>IP: {sess.ipAddress}</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] text-zinc-400 font-bold">{sess.startedAt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Login History */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Riwayat Log Masuk</h3>
                  
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 no-scrollbar text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    {loginHistory.map((log) => (
                      <div key={log.id} className="flex justify-between items-center p-2 bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${log.status === "Success" ? "bg-emerald-500" : "bg-red-500"}`} />
                          <span>{log.device} ({log.location})</span>
                        </div>
                        <span className="text-[9px] text-zinc-400 font-bold">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: PRIVACY */}
            {activeTab === "privacy" && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Local Encryption */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-2">Lindungi Catatan Pribadi Saya</h3>
                  <p className="text-[10px] text-zinc-450 mb-4">Mengamankan catatan keuangan, tugas, dan target Anda secara offline di media penyimpanan lokal.</p>
                  
                  <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl">
                    <div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">Perlindungan Catatan Lokal: {encryptionEnabled ? "AKTIF" : "NONAKTIF"}</span>
                      <p className="text-[9px] text-zinc-400 mt-0.5">Mengaktifkan enkripsi internal demi keamanan privasi penuh data pribadi.</p>
                    </div>
                    
                    <button
                      onClick={() => setEncryptionEnabled(!encryptionEnabled)}
                      className="text-violet-650 hover:text-violet-500 transition-colors"
                    >
                      {encryptionEnabled ? (
                        <ToggleRight className="w-10 h-10" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-zinc-400" />
                      )}
                    </button>
                  </div>
                </div>
 
                {/* AI Privacy Consent System */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-2">
                    <Brain className="w-5 h-5 text-violet-500" />
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Persetujuan Layanan Asisten AI</h3>
                  </div>
                  <p className="text-[10px] text-zinc-400 mb-4">Atur izin persetujuan mengenai data apa saja yang dapat diproses dan dibantu oleh asisten pintar AI.</p>
                  
                  <div className="space-y-2.5">
                    {[
                      { key: "analyzeData" as const, label: "Izinkan AI Membantu Mengakses Data Profil Utama", desc: "Mengizinkan asisten AI memahami preferensi profil dasar Anda secara cerdas." },
                      { key: "analyzeFinance" as const, label: "Izinkan AI Membantu Menganalisis Keuangan Saya", desc: "Mengizinkan asisten AI menganalisis kondisi finansial untuk memberikan rekomendasi rencana anggaran." },
                      { key: "analyzeGoals" as const, label: "Izinkan AI Menganalisis Target Pencapaian Saya", desc: "Mengizinkan asisten AI memetakan roadmap strategis pencapaian target impian Anda." },
                      { key: "analyzeTasks" as const, label: "Izinkan AI Membantu Menyusun Tugas Saya", desc: "Mengizinkan asisten AI membantu mengurai daftar tugas harian Anda." }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
                        <div>
                          <span className="text-xs font-bold text-zinc-900 dark:text-white">{item.label}</span>
                          <p className="text-[9px] text-zinc-400 mt-0.5">{item.desc}</p>
                        </div>
                        <button
                          onClick={() => setAIConsent(item.key, !aiConsents[item.key])}
                          className="text-violet-650 hover:text-violet-500 transition-colors"
                        >
                          {aiConsents[item.key] ? (
                            <ToggleRight className="w-10 h-10" />
                          ) : (
                            <ToggleLeft className="w-10 h-10 text-zinc-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Import / Export JSON Backup */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-2">Pencadangan Data (Backup Utility)</h3>
                  <p className="text-[10px] text-zinc-400 mb-4 font-semibold">Unduh seluruh database local state Anda ke dalam file JSON, atau pulihkan data dari file backup eksternal.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      onClick={handleExportData}
                      className="flex items-center justify-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-3 text-xs font-bold text-zinc-700 dark:text-zinc-300 transition-all"
                    >
                      <FileOutput className="w-4 h-4 text-violet-500" />
                      <span>Ekspor Data ke JSON</span>
                    </button>
                    
                    <button
                      onClick={handleImportData}
                      className="flex items-center justify-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-3 text-xs font-bold text-zinc-700 dark:text-zinc-300 transition-all"
                    >
                      <FileInput className="w-4 h-4 text-emerald-500" />
                      <span>Impor Data dari JSON</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: FEATURE FLAGS */}
            {activeTab === "flags" && (
              <motion.div
                key="flags"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-2">
                    <Sparkles className="w-5 h-5 text-violet-500" />
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Admin Feature Flags (Monetization Simulation)</h3>
                  </div>
                  <p className="text-[10px] text-zinc-400 mb-4 leading-relaxed font-semibold">
                    Simulasikan pembatasan fitur premium dan monetisasi. Toggle flags di bawah ini untuk melihat efek penguncian layar / menu secara live pada halaman **Billing**, **Teams**, dan modul **AI**.
                  </p>

                  <div className="space-y-2.5">
                    {[
                      { key: "ENABLE_BILLING" as const, label: "Aktifkan Modul Billing", desc: "Membuka halaman penawaran paket / pembayaran / billing." },
                      { key: "ENABLE_TEAMS" as const, label: "Aktifkan Modul Teams", desc: "Membuka halaman workspace kolaboratif tim / delegasi tugas." },
                      { key: "ENABLE_AI_PREMIUM" as const, label: "Aktifkan AI Premium Advisor", desc: "Membuka fitur asisten AI keuangan & goals tingkat lanjut." },
                      { key: "ENABLE_PAYMENT_GATEWAY" as const, label: "Aktifkan Midtrans Sandbox Gateway", desc: "Membuka interface form pengisian kartu pembayaran demo." }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl">
                        <div>
                          <span className="text-xs font-bold text-zinc-900 dark:text-white">{item.label}</span>
                          <p className="text-[9px] text-zinc-400 mt-0.5">{item.desc}</p>
                        </div>
                        <button
                          onClick={() => setFeatureFlag(item.key, !featureFlags[item.key])}
                          className="text-violet-650 hover:text-violet-500 transition-colors"
                        >
                          {featureFlags[item.key] ? (
                            <ToggleRight className="w-10 h-10" />
                          ) : (
                            <ToggleLeft className="w-10 h-10 text-zinc-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/15 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed font-semibold text-zinc-650 dark:text-zinc-450">
                  <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p>
                    <span className="text-zinc-900 dark:text-white font-bold">Petunjuk Pengujian:</span> Cobalah matikan <span className="text-violet-500">ENABLE_TEAMS</span>, lalu navigasikan ke halaman Teams di sidebar. Sistem akan langsung mengunci akses workspace dengan lock screen interaktif.
                  </p>
                </div>
              </motion.div>
            )}

            {/* TAB: FEEDBACK */}
            {activeTab === "feedback" && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {moduleFlags.feedback === "DISABLED" ? (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
                    <MessageSquareText className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Belum ada survey aktif saat ini.</h3>
                    <p className="text-xs text-zinc-500">Fitur feedback sedang dinonaktifkan oleh administrator.</p>
                  </div>
                ) : (
                  <>
                    {(() => {
                      const activeSurveys = surveyCampaigns.filter(c => c.status === "ACTIVE")
                      if (activeSurveys.length === 0) {
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
                            <MessageSquareText className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Belum ada survey aktif saat ini.</h3>
                            <p className="text-xs text-zinc-500">Silakan cek kembali nanti untuk survey terbaru.</p>
                          </div>
                        )
                      }
                      return activeSurveys.map(campaign => {
                        const alreadySubmitted = surveySubmissions.some(
                          s => s.campaignId === campaign.id && s.userId === currentUser.username
                        )
                        if (alreadySubmitted) {
                          return (
                            <div key={campaign.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 text-center space-y-4">
                              <Check className="w-10 h-10 text-emerald-500 mx-auto" />
                              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{campaign.title}</h3>
                              <p className="text-xs text-zinc-500">Anda sudah mengisi survey ini. Terima kasih atas partisipasi Anda!</p>
                            </div>
                          )
                        }
                        return <FeedbackForm key={campaign.id} campaign={campaign} userName={currentUser.name} userId={currentUser.username} onSubmit={submitSurvey} />
                      })
                    })()}
                  </>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  )
}

function FeedbackForm({ campaign, userName, userId, onSubmit }: {
  campaign: SurveyCampaign
  userName: string
  userId: string
  onSubmit: (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => SurveySubmission
}) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const surveyAnswers: SurveyAnswer[] = campaign.questions.map(q => ({
      questionId: q.id,
      question: q.question,
      type: q.type,
      answer: answers[q.id] || (q.type === "text" || q.type === "textarea" ? "" : q.type === "multiple_choice" ? [] : ""),
    }))
    onSubmit(campaign.id, userId, userName, surveyAnswers)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
        <Send className="w-10 h-10 text-emerald-500 mx-auto" />
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Feedback Terkirim!</h3>
        <p className="text-xs text-zinc-500">Terima kasih atas saran dan masukan Anda untuk NEXAI OS.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-6">
      <div>
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{campaign.title}</h3>
        <p className="text-xs text-zinc-500 mt-1">{campaign.description}</p>
      </div>

      {campaign.questions.map((q, idx) => (
        <div key={q.id} className="space-y-2">
          <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-[10px] font-black flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            {q.question}
          </label>

          {q.type === "rating" && (
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: String(star) }))}
                  className={`p-2 rounded-xl transition-all ${
                    answers[q.id] === String(star)
                      ? "text-yellow-400 bg-yellow-400/10 border border-yellow-400/30"
                      : "text-zinc-300 dark:text-zinc-600 hover:text-yellow-400"
                  }`}
                >
                  <Star className={`w-6 h-6 ${answers[q.id] === String(star) ? "fill-yellow-400" : ""}`} />
                </button>
              ))}
            </div>
          )}

          {q.type === "yes_no" && (
            <div className="flex gap-3">
              {["yes", "no"].map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    answers[q.id] === opt
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                  }`}
                >
                  {opt === "yes" ? "Ya" : "Tidak"}
                </button>
              ))}
            </div>
          )}

          {q.type === "single_choice" && q.options && (
            <div className="space-y-1.5">
              {q.options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                    answers[q.id] === opt
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {q.type === "multiple_choice" && q.options && (
            <div className="space-y-1.5">
              {q.options.map(opt => {
                const selected = (answers[q.id] as string[]) || []
                const isSelected = selected.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers(a => {
                        const current = (a[q.id] as string[]) || []
                        return {
                          ...a,
                          [q.id]: isSelected
                            ? current.filter(v => v !== opt)
                            : [...current, opt],
                        }
                      })
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-violet-400"
                    }`}
                  >
                    {isSelected ? "✓ " : ""}{opt}
                  </button>
                )
              })}
            </div>
          )}

          {q.type === "text" && (
            <input
              type="text"
              value={(answers[q.id] as string) || ""}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
              placeholder="Ketik jawaban Anda..."
            />
          )}

          {q.type === "textarea" && (
            <textarea
              value={(answers[q.id] as string) || ""}
              onChange={e => setAnswers(a => ({ ...a, [q.id]: e.target.value }))}
              rows={3}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none resize-none"
              placeholder="Ketik jawaban Anda..."
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
      >
        <Send className="w-4 h-4" />
        Kirim Feedback
      </button>
    </form>
  )
}
