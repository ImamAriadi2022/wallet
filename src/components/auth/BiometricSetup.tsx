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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.18 }}
      className="text-center space-y-6"
    >
      <div className="flex justify-center">
        <div className="w-16 h-16 bg-[var(--accent-subtle)] border border-[var(--border)] text-[var(--accent)] rounded-full flex items-center justify-center">
          <Fingerprint className="w-8 h-8" strokeWidth={1.75} />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-[11px] font-medium uppercase text-[var(--success)] tracking-wider">PIN Berhasil Disiapkan</span>
        <h3 className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">Aktifkan Kunci Biometrik?</h3>
        <p className="text-[13px] leading-relaxed px-2 text-[var(--text-secondary)]">
          Gunakan simulasi sensor wajah (Face ID) atau sidik jari (Touch ID) untuk login cepat berikutnya.
        </p>
      </div>

      <div className="space-y-2.5 pt-1">
        <button onClick={onComplete}
          className="w-full nx-button-primary min-h-[44px] font-medium">
          <Smartphone className="w-4 h-4" strokeWidth={1.75} />
          <span>Aktifkan &amp; Masuk</span>
        </button>
        <button onClick={onComplete}
          className="w-full nx-button-secondary min-h-[44px] font-medium">
          Lewati
        </button>
      </div>
    </motion.div>
  )
}
