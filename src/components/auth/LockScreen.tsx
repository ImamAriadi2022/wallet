"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Lock, Fingerprint, UserCheck, Smartphone } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface Props {
  userName: string
  userAvatar: string
  customPin: string
  hasLocalUnlockSetup: boolean
  onUnlock: () => void
}

const LockScreen = React.memo(function LockScreen({ userName, customPin, hasLocalUnlockSetup, onUnlock }: Props) {
  const [pinVal, setPinVal] = useState("")
  const [pinError, setPinError] = useState(false)
  const [bioScanning, setBioScanning] = useState(false)
  const [bioSuccess, setBioSuccess] = useState(false)

  const handleClick = (num: string) => {
    if (!customPin || bioScanning || bioSuccess) return
    if (pinVal.length < 4) {
      const next = pinVal + num
      setPinVal(next)
      setPinError(false)
      if (next === customPin) {
        setTimeout(() => { onUnlock(); setPinVal("") }, 300)
      } else if (next.length === 4) {
        setTimeout(() => { setPinError(true); setPinVal("") }, 300)
      }
    }
  }

  const handleBackspace = () => setPinVal(pinVal.slice(0, -1))

  const handleBiometric = () => {
    if (!hasLocalUnlockSetup || bioScanning || bioSuccess) return
    setBioScanning(true)
    setPinError(false)
    setTimeout(() => {
      setBioScanning(false)
      setBioSuccess(true)
      setTimeout(() => { onUnlock(); setBioSuccess(false) }, 1000)
    }, 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-[var(--text-primary)] p-4 font-sans select-none">
      <div className="w-full max-w-[360px] bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-7 shadow-[var(--shadow-elevated)] flex flex-col items-center">
        <motion.div initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-7 text-center"
        >
          <div className="w-14 h-14 bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[var(--accent)] mx-auto relative mb-4">
            <Lock className="w-6 h-6" strokeWidth={1.75} />
            {bioScanning && (
              <div className="absolute inset-0 border-2 border-[var(--accent)] border-t-transparent animate-spin rounded-full" />
            )}
          </div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]">{userName || "NexAI User"}</h2>
          <p className="text-[12px] mt-1 text-[var(--text-secondary)]">Terkunci · Masukkan PIN Anda</p>
        </motion.div>

        <AnimatePresence>
          {bioScanning && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              className="bg-[var(--accent-subtle)] border border-[var(--border)] p-3 w-full text-center text-[12px] font-medium text-[var(--accent)] flex items-center justify-center gap-2.5 mb-5 rounded-[12px]">
              <Fingerprint className="w-4 h-4 animate-pulse" strokeWidth={1.75} />
              <span>Memindai Biometrik...</span>
            </motion.div>
          )}
          {bioSuccess && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--surface-secondary)] border border-[var(--border)] p-3 w-full text-center text-[12px] font-medium text-[var(--success)] flex items-center justify-center gap-2.5 mb-5 rounded-[12px]">
              <UserCheck className="w-4 h-4" strokeWidth={1.75} />
              <span>Terverifikasi. Membuka kunci...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4 justify-center mb-7">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className={cn("w-3 h-3 rounded-full transition-all duration-150",
              pinError ? "bg-[var(--danger)] animate-bounce" :
              idx < pinVal.length ? "bg-[var(--accent)] scale-110" : "bg-[var(--separator)]"
            )} />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-[240px]">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button key={num} onClick={() => handleClick(num)} disabled={bioScanning || bioSuccess}
              className="w-15 h-15 bg-[var(--surface-secondary)] hover:bg-[var(--border)] active:bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[17px] font-semibold text-[var(--text-primary)] transition-colors cursor-pointer mx-auto tabular-nums disabled:opacity-50">
              {num}
            </button>
          ))}
          <button onClick={handleBiometric} disabled={bioScanning || bioSuccess} title="Simulasi Face ID"
            className="w-15 h-15 bg-transparent hover:bg-[var(--surface-secondary)] rounded-full flex items-center justify-center transition-colors text-[var(--accent)] cursor-pointer mx-auto disabled:opacity-50">
            <Fingerprint className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <button onClick={() => handleClick("0")} disabled={bioScanning || bioSuccess}
            className="w-15 h-15 bg-[var(--surface-secondary)] hover:bg-[var(--border)] active:bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[17px] font-semibold text-[var(--text-primary)] transition-colors cursor-pointer mx-auto tabular-nums disabled:opacity-50">
            0
          </button>
          <button onClick={handleBackspace} disabled={bioScanning || bioSuccess}
            className="w-15 h-15 bg-transparent hover:bg-[var(--surface-secondary)] rounded-full flex items-center justify-center text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mx-auto disabled:opacity-50">
            Hapus
          </button>
        </div>

        <button onClick={handleBiometric}
          className="mt-7 text-[12px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] flex items-center gap-1.5 cursor-pointer">
          <Smartphone className="w-3.5 h-3.5" strokeWidth={1.75} />
          Simulasi Biometrik WebAuthn
        </button>
      </div>
    </div>
  )
})

export default LockScreen
