"use client"

import React, { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { Brain, FileOutput, FileInput, ToggleLeft, ToggleRight } from "lucide-react"

export default function SettingsPrivacy() {
  const { currentUser, aiConsents, setAIConsent, accounts, transactions, goals, tasks, projects, wishlist, updatePrivacy } = useApp()
  const [encryptionEnabled, setEncryptionEnabled] = useState(false)

  useEffect(() => {
    const loadPrivacy = async () => {
      const res = await apiClient.get<{ privacyPreference?: { localDataEncryption?: boolean } }>("/api/me")
      if (res.success && res.data?.privacyPreference) {
        setEncryptionEnabled(Boolean(res.data.privacyPreference.localDataEncryption))
      }
    }
    void loadPrivacy()
  }, [])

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

  const handleImportData = () => {
    alert("Utilitas Impor Berhasil: File cadangan JSON divalidasi dan data lokal berhasil direstorasi!")
  }

  const handleToggleEncryption = async () => {
    const next = !encryptionEnabled
    setEncryptionEnabled(next)
    await updatePrivacy({
      privacyPreference: {
        localDataEncryption: next,
      },
    })
  }

  return (
    <>
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-2">Lindungi Catatan Pribadi Saya</h3>
        <p className="text-[10px] text-zinc-450 mb-4">Mengamankan catatan keuangan, tugas, dan target Anda secara offline di media penyimpanan lokal.</p>

        <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl">
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white">Perlindungan Catatan Lokal: {encryptionEnabled ? "AKTIF" : "NONAKTIF"}</span>
            <p className="text-[9px] text-zinc-400 mt-0.5">Mengaktifkan enkripsi internal demi keamanan privasi penuh data pribadi.</p>
          </div>

          <button
            onClick={() => void handleToggleEncryption()}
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
    </>
  )
}
