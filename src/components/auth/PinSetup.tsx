"use client"

import React, { useState } from "react"
import { motion } from "framer-motion"
import { ShieldCheck } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"

interface Props {
  onPinSet: (pin: string) => void
  pinError: string
  onErrorClear: () => void
}

export default function PinSetup({ onPinSet, pinError, onErrorClear }: Props) {
  const [step, setStep] = useState<"enter" | "confirm">("enter")
  const [enteredPin, setEnteredPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")

  const handleClick = (num: string) => {
    onErrorClear()
    if (step === "enter") {
      if (enteredPin.length < 4) {
        const next = enteredPin + num
        setEnteredPin(next)
        if (next.length === 4) {
          setTimeout(() => { setStep("confirm") }, 305)
        }
      }
    } else {
      if (confirmPin.length < 4) {
        const next = confirmPin + num
        setConfirmPin(next)
        if (next.length === 4) {
          if (enteredPin === next) {
            setTimeout(() => onPinSet(enteredPin), 305)
          } else {
            setTimeout(() => {
              setEnteredPin("")
              setConfirmPin("")
              setStep("enter")
            }, 305)
          }
        }
      }
    }
  }

  const handleClear = () => {
    if (step === "enter") setEnteredPin("")
    else setConfirmPin("")
  }

  const currentVal = step === "enter" ? enteredPin : confirmPin

  return (
    <motion.div
      key="pin_setup"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.18 }}
      className="flex flex-col items-center"
    >
      <div className="w-12 h-12 bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[var(--accent)] mb-4">
        <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
      </div>

      <h3 className="text-[15px] font-semibold tracking-tight text-center text-[var(--text-primary)]">
        {step === "enter" ? "Buat PIN Keamanan Baru" : "Konfirmasi PIN Keamanan Baru"}
      </h3>
      <p className="text-[12px] text-center mt-1 max-w-xs leading-relaxed text-[var(--text-secondary)]">
        {step === "enter"
          ? "Masukkan kode PIN 4-digit untuk mengamankan workspace Anda."
          : "Masukkan kembali 4-digit PIN Anda untuk memverifikasi kecocokan."}
      </p>

      {pinError && (
        <div className="text-[12px] font-medium text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/25 px-3 py-1.5 mt-3 text-center rounded-[10px]">
          {pinError}
        </div>
      )}

      <div className="flex gap-4 justify-center my-6">
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < currentVal.length
          return (
            <div key={idx} className={cn(
              "w-3.5 h-3.5 rounded-full transition-all duration-150",
              filled ? "bg-[var(--accent)] scale-110" : "bg-[var(--separator)]"
            )} />
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] mt-1">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
          <button key={num} type="button" onClick={() => handleClick(num)}
            className="w-14 h-14 bg-[var(--surface-secondary)] hover:bg-[var(--border)] active:bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[16px] font-semibold text-[var(--text-primary)] transition-colors cursor-pointer mx-auto tabular-nums">
            {num}
          </button>
        ))}
        <div />
        <button type="button" onClick={() => handleClick("0")}
          className="w-14 h-14 bg-[var(--surface-secondary)] hover:bg-[var(--border)] active:bg-[var(--accent-subtle)] border border-[var(--border)] rounded-full flex items-center justify-center text-[16px] font-semibold text-[var(--text-primary)] transition-colors cursor-pointer mx-auto tabular-nums">
          0
        </button>
        <button type="button" onClick={handleClear}
          className="w-14 h-14 bg-transparent hover:bg-[var(--surface-secondary)] rounded-full flex items-center justify-center text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer mx-auto">
          Hapus
        </button>
      </div>
    </motion.div>
  )
}
