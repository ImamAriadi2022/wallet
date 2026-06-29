"use client"

import React from "react"
import { motion } from "framer-motion"
import { Fingerprint, Smartphone } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface Props {
  onComplete: () => void
}

export default function BiometricSetup({ onComplete }: Props) {
  return (
    <motion.div
      key="biometric_setup"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
      className="text-center space-y-6"
    >
      <div className="flex justify-center">
        <div className={cn("w-16 h-16 bg-violet-600/10 border border-violet-500/20 text-violet-400 flex items-center justify-center", radius.full, shadows.xl)}>
          <Fingerprint className="w-8 h-8" />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">MANDATORY PIN BERHASIL DISIAPKAN</span>
        <h3 className={cn("text-sm font-black uppercase tracking-wider", colors.text.inverse)}>Aktifkan Kunci Biometrik?</h3>
        <p className={cn("text-xs font-semibold leading-relaxed px-4", colors.text.muted)}>
          Gunakan simulasi sensor wajah (Face ID) atau sidik jari (Touch ID) WebAuthn untuk login cepat berikutnya.
        </p>
      </div>

      <div className="space-y-2 pt-2">
        <button onClick={onComplete}
          className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2", radius.xl, colors.text.inverse)}>
          <Smartphone className="w-4 h-4" />
          <span>Aktifkan & Masuk ke Workspace</span>
        </button>
        <button onClick={onComplete}
          className={cn("w-full bg-transparent hover:bg-white/5 border border-zinc-800 hover:text-white py-3 text-xs font-black transition-all", radius.xl, colors.text.muted)}>
          Lewati Setup Biometrik
        </button>
      </div>
    </motion.div>
  )
}
