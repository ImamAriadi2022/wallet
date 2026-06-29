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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center"
    >
      <div className={cn("w-12 h-12 bg-violet-650/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4", radius.full)}>
        <ShieldCheck className="w-6 h-6" />
      </div>

      <h3 className={cn("text-sm font-black uppercase tracking-wider text-center", colors.text.inverse)}>
        {step === "enter" ? "Buat PIN Keamanan Baru" : "Konfirmasi PIN Keamanan Baru"}
      </h3>
      <p className={cn("text-[10px] font-semibold text-center mt-1 max-w-xs leading-relaxed", colors.text.muted)}>
        {step === "enter"
          ? "Sistem NEXAI mewajibkan kode PIN 4-digit untuk mengamankan data terenkripsi lokal Anda."
          : "Masukkan kembali 4-digit PIN Anda untuk memverifikasi kecocokan."}
      </p>

      {pinError && (
        <div className={cn("text-[10px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 mt-3 text-center", radius.xl)}>
          {pinError}
        </div>
      )}

      <div className="flex gap-4 justify-center my-6">
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < currentVal.length
          return (
            <div key={idx} className={cn(
              "w-3.5 h-3.5 transition-all duration-150", radius.full,
              filled ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50" : "bg-zinc-800"
            )} />
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] mt-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
          <button key={num} type="button" onClick={() => handleClick(num)}
            className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all outline-none", radius.full, colors.text.inverse)}>
            {num}
          </button>
        ))}
        <div />
        <button type="button" onClick={() => handleClick("0")}
          className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all outline-none", radius.full, colors.text.inverse)}>
          0
        </button>
        <button type="button" onClick={handleClear}
          className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 flex items-center justify-center text-[10px] font-black outline-none", radius.full, colors.text.muted)}>
          Clear
        </button>
      </div>
    </motion.div>
  )
}
