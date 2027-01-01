"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { Smartphone, MapPin, Check, Eye, EyeOff } from "lucide-react"

export default function SettingsSecurity() {
  const { activeSessions, loginHistory, setupPin } = useApp()
  const [pinInput, setPinInput] = useState("")
  const [showPin, setShowPin] = useState(false)
  const [pinSuccess, setPinSuccess] = useState(false)
  const [pinError, setPinError] = useState("")

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pinInput.length === 4) {
      setPinError("")
      const res = await setupPin(pinInput)
      if (res.success) {
        setPinSuccess(true)
        setTimeout(() => {
          setPinSuccess(false)
          setPinInput("")
        }, 2000)
      } else {
        setPinError(res.error || "Gagal menyimpan PIN")
      }
    }
  }

  return (
    <>
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)]">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-1">Setup Kode PIN</h3>
        <p className="text-[12px] text-[var(--text-secondary)] mb-4">PIN ini digunakan untuk mengamankan layar kunci Biometrik / PIN pad Anda.</p>

        <form onSubmit={handleSavePin} className="flex gap-2.5 max-w-sm">
          <div className="relative flex-1">
            <input
              type={showPin ? "text" : "password"}
              placeholder="PIN Baru (4 Digit)"
              maxLength={4}
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="nx-input pr-11 min-h-[42px]"
            />
            <button
              type="button"
              onClick={() => setShowPin(!showPin)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
              aria-label={showPin ? "Sembunyikan PIN" : "Lihat PIN"}
            >
              {showPin ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
            </button>
          </div>
          <button
            type="submit"
            disabled={pinInput.length !== 4}
            className="nx-button-primary min-h-[42px] whitespace-nowrap"
          >
            Set PIN
          </button>
        </form>

        {pinSuccess && (
          <span className="text-[12px] font-medium text-[var(--success)] mt-2.5 flex items-center gap-1.5">
            <Check className="w-4 h-4" strokeWidth={1.75} /> PIN Keamanan Baru Berhasil Diaktifkan!
          </span>
        )}
        {pinError && (
          <span className="text-[12px] font-medium text-[var(--danger)] mt-2.5 block">{pinError}</span>
        )}
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] overflow-hidden shadow-[var(--shadow-card)]">
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Sesi Browser Aktif</h3>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {activeSessions.map((sess) => (
            <div
              key={sess.id}
              className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[13px] font-medium text-[var(--text-primary)] truncate">{sess.device}</h4>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-tertiary)] mt-0.5">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" strokeWidth={1.75} />{sess.location}</span>
                    <span className="tabular-nums">IP: {sess.ipAddress}</span>
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums shrink-0">{sess.startedAt}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] overflow-hidden shadow-[var(--shadow-card)]">
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border)]">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Riwayat Log Masuk</h3>
        </div>

        <div className="divide-y divide-[var(--border)] max-h-56 overflow-y-auto">
          {loginHistory.map((log) => (
            <div key={log.id} className="flex justify-between items-center gap-3 px-5 sm:px-6 py-3 text-[12px]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${log.status === "Success" ? "bg-[var(--success)]" : "bg-[var(--danger)]"}`} />
                <span className="text-[var(--text-primary)] truncate">{log.device} ({log.location})</span>
              </div>
              <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums shrink-0">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
