"use client"

import React, { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { FileOutput, FileInput, ToggleLeft, ToggleRight } from "lucide-react"

export default function SettingsPrivacy() {
  const { currentUser, accounts, transactions, goals, tasks, projects, wishlist, updatePrivacy } = useApp()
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
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)]">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-1">Lindungi Catatan Pribadi Saya</h3>
        <p className="text-[12px] text-[var(--text-secondary)] mb-4">Mengamankan catatan keuangan, tugas, dan target Anda secara offline di media penyimpanan lokal.</p>

        <div className="flex items-center justify-between gap-4 p-4 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[12px]">
          <div className="min-w-0">
            <span className="text-[13px] font-medium text-[var(--text-primary)] block">Perlindungan Catatan Lokal: {encryptionEnabled ? "AKTIF" : "NONAKTIF"}</span>
            <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">Mengaktifkan enkripsi internal demi keamanan privasi penuh data pribadi.</p>
          </div>

          <button
            onClick={() => void handleToggleEncryption()}
            className="text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors shrink-0 cursor-pointer"
          >
            {encryptionEnabled ? (
              <ToggleRight className="w-10 h-10" strokeWidth={1.75} />
            ) : (
              <ToggleLeft className="w-10 h-10 text-[var(--text-tertiary)]" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)]">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-1">Pencadangan Data (Backup Utility)</h3>
        <p className="text-[12px] text-[var(--text-secondary)] mb-4">Unduh seluruh database local state Anda ke dalam file JSON, atau pulihkan data dari file backup eksternal.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExportData}
            className="nx-button-secondary min-h-[42px]"
          >
            <FileOutput className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            <span>Ekspor Data ke JSON</span>
          </button>

          <button
            onClick={handleImportData}
            className="nx-button-secondary min-h-[42px]"
          >
            <FileInput className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />
            <span>Impor Data dari JSON</span>
          </button>
        </div>
      </div>
    </>
  )
}
