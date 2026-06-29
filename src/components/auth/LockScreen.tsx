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

const LockScreen = React.memo(function LockScreen({ userName, userAvatar, customPin, hasLocalUnlockSetup, onUnlock }: Props) {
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
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
      <div className={cn("absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] bg-violet-900/10 blur-[130px] pointer-events-none", radius.full)} />

      <div className="w-full max-w-sm flex flex-col items-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-8 text-center"
        >
          <div className={cn("w-16 h-16 bg-white/5 border border-white/10 flex items-center justify-center text-violet-400 mx-auto relative mb-4", radius.full, shadows["2xl"])}>
            <Lock className="w-7 h-7" />
            {bioScanning && (
              <div className={cn("absolute inset-0 border-2 border-violet-500 border-t-transparent animate-spin", radius.full)} />
            )}
          </div>
          <h2 className={cn("text-xl font-bold", colors.text.inverse)}>{userName || "NEXAI User"}</h2>
          <p className={cn("text-xs mt-1", colors.text.secondary)}>Sistem Terkunci • Masukkan PIN Anda</p>
        </motion.div>

        <AnimatePresence>
          {bioScanning && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className={cn("bg-violet-950/20 border border-violet-500/25 p-4 w-full text-center text-xs font-semibold text-violet-300 flex items-center justify-center gap-3 mb-6", radius["2xl"])}>
              <Fingerprint className="w-5 h-5 animate-pulse text-violet-400" />
              <span>Memindai Biometrik Sidik Jari / Wajah...</span>
            </motion.div>
          )}
          {bioSuccess && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={cn("bg-emerald-955/20 border border-emerald-500/25 p-4 w-full text-center text-xs font-semibold text-emerald-300 flex items-center justify-center gap-3 mb-6", radius["2xl"])}>
              <UserCheck className="w-5 h-5 text-emerald-400" />
              <span>Biometrik Terverifikasi! Membuka Kunci...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4 justify-center mb-8">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className={cn("w-3.5 h-3.5 transition-all duration-150", radius.full,
              pinError ? "bg-red-500 animate-bounce" :
              idx < pinVal.length ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50" : "bg-zinc-800"
            )} />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 w-full max-w-[280px]">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button key={num} onClick={() => handleClick(num)} disabled={bioScanning || bioSuccess}
              className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 hover:border-white/10 flex items-center justify-center text-lg font-bold transition-all outline-none", radius.full, colors.text.inverse)}>
              {num}
            </button>
          ))}
          <button onClick={handleBiometric} disabled={bioScanning || bioSuccess} title="Simulasi Face ID"
            className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-violet-400 outline-none", radius.full)}>
            <Fingerprint className="w-6 h-6" />
          </button>
          <button onClick={() => handleClick("0")} disabled={bioScanning || bioSuccess}
            className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 flex items-center justify-center text-lg font-bold transition-all outline-none", radius.full, colors.text.inverse)}>
            0
          </button>
          <button onClick={handleBackspace} disabled={bioScanning || bioSuccess}
            className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all outline-none", radius.full, colors.text.muted)}>
            Clear
          </button>
        </div>

        <button onClick={handleBiometric}
          className={cn("mt-8 text-xs font-bold text-violet-400 hover:text-violet-305 flex items-center gap-1.5")}>
          <Smartphone className="w-3.5 h-3.5" />
          Simulasi Biometrik WebAuthn
        </button>
      </div>
    </div>
  )
})

export default LockScreen
