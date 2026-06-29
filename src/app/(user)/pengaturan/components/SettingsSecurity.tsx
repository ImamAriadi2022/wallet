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
            className="nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white rounded-xl px-4 py-2.5 text-xs font-bold transition-all shadow-sm"
          >
            Set PIN
          </button>
        </form>

        {pinSuccess && (
          <span className="text-[10px] font-bold text-emerald-500 mt-2 flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> PIN Keamanan Baru Berhasil Diaktifkan!
          </span>
        )}
        {pinError && (
          <span className="text-[10px] font-bold text-red-500 mt-2 block">{pinError}</span>
        )}
      </div>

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
    </>
  )
}
