"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Play, Pause, RotateCcw, Award, CheckCircle, BellRing } from "lucide-react"

interface TimerTabProps {
  onAddFocusMinutes: (minutes: number) => void
  focusMinutesToday: number
}

type Mode = "WORK" | "SHORT" | "LONG"

const MODE_CONFIG = {
  WORK: { label: "Fokus Kerja", minutes: 25, color: "text-violet-400 stroke-violet-500 bg-violet-500/10" },
  SHORT: { label: "Istirahat Pendek", minutes: 5, color: "text-emerald-400 stroke-emerald-500 bg-emerald-500/10" },
  LONG: { label: "Istirahat Panjang", minutes: 15, color: "text-sky-400 stroke-sky-500 bg-sky-500/10" }
}

export default function TimerTab({
  onAddFocusMinutes,
  focusMinutesToday
}: TimerTabProps) {
  const [mode, setMode] = useState<Mode>("WORK")
  const [timeLeft, setTimeLeft] = useState(MODE_CONFIG.WORK.minutes * 60)
  const [isActive, setIsActive] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Track if session is completed
  const [completedSessions, setCompletedSessions] = useState(0)
  const [showCelebrate, setShowCelebrate] = useState(false)

  const config = MODE_CONFIG[mode]
  const totalSeconds = config.minutes * 60
  const progress = (timeLeft / totalSeconds) * 100

  // Format Time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  // Handle Mode Change
  const handleModeChange = (newMode: Mode) => {
    setIsActive(false)
    if (timerRef.current) clearInterval(timerRef.current)
    setMode(newMode)
    setTimeLeft(MODE_CONFIG[newMode].minutes * 60)
  }

  // Play/Pause timer
  const toggleTimer = () => {
    setIsActive(!isActive)
  }

  // Reset timer
  const resetTimer = () => {
    setIsActive(false)
    if (timerRef.current) clearInterval(timerRef.current)
    setTimeLeft(config.minutes * 60)
  }

  // Timer Tick Logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer Finished!
            setIsActive(false)
            if (timerRef.current) clearInterval(timerRef.current)

            // Play notification sound if browser supports
            try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
              const osc = audioCtx.createOscillator()
              osc.type = "sine"
              osc.frequency.setValueAtTime(880, audioCtx.currentTime)
              osc.connect(audioCtx.destination)
              osc.start()
              osc.stop(audioCtx.currentTime + 0.3)
            } catch (e) {
              console.log("Audio not supported or allowed by policy yet.")
            }

            if (mode === "WORK") {
              onAddFocusMinutes(MODE_CONFIG.WORK.minutes)
              setCompletedSessions(prev => prev + 1)
              setShowCelebrate(true)
              setTimeout(() => setShowCelebrate(false), 3000)
            }

            // Automatically switch mode
            if (mode === "WORK") {
              // Alternate to break
              handleModeChange("SHORT")
            } else {
              handleModeChange("WORK")
            }

            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isActive, mode])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col items-center space-y-6"
    >
      <div className="text-center">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">Timer Fokus Pomodoro</h3>
        <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">Fokus penuh 25 menit lalu istirahat sejenak</p>
      </div>

      {/* Mode Switches */}
      <div className="flex bg-[var(--surface)] border border-[var(--border)] p-1 rounded-2xl w-full">
        {(["WORK", "SHORT", "LONG"] as const).map((m) => (
          <button
            key={m}
            onClick={() => handleModeChange(m)}
            className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all duration-200 ${
              mode === m
                ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow"
                : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {m === "WORK" && "Fokus"}
            {m === "SHORT" && "Istirahat (S)"}
            {m === "LONG" && "Istirahat (L)"}
          </button>
        ))}
      </div>

      {/* Large Timer Progress Circle */}
      <div className="relative w-56 h-56 flex items-center justify-center">
        {/* Pulsing glow background when active */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0.2 }}
              animate={{ scale: 1.15, opacity: 0.4 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
              className="absolute inset-0 rounded-full bg-violet-600/10 blur-xl"
            />
          )}
        </AnimatePresence>

        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="112"
            cy="112"
            r="96"
            className="stroke-zinc-900"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="112"
            cy="112"
            r="96"
            className={mode === "WORK" ? "stroke-violet-500" : mode === "SHORT" ? "stroke-emerald-500" : "stroke-sky-500"}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={602.8}
            animate={{ strokeDashoffset: 602.8 - (602.8 * progress) / 100 }}
            transition={{ duration: 0.35, ease: "linear" }}
          />
        </svg>

        {/* Digital Clock display */}
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-black tracking-tight text-[var(--text-primary)]">{formatTime(timeLeft)}</span>
          <span className={`text-[9px] font-black uppercase tracking-widest mt-1.5 px-2 py-0.5 rounded-full ${MODE_CONFIG[mode].color}`}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Timer Controls */}
      <div className="flex items-center gap-6 justify-center">
        {/* Reset button */}
        <button
          onClick={resetTimer}
          className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center active:scale-95 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Play/Pause Button */}
        <button
          onClick={toggleTimer}
          className="w-16 h-16 rounded-2xl bg-violet-600 hover:bg-violet-750 text-white flex items-center justify-center shadow-lg shadow-violet-500/20 active:scale-95 transition-all"
        >
          {isActive ? (
            <Pause className="w-6 h-6 fill-white stroke-none" />
          ) : (
            <Play className="w-6 h-6 fill-white stroke-none ml-1" />
          )}
        </button>

        {/* Completed Indicator */}
        <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] flex flex-col items-center justify-center">
          <span className="text-xs font-black text-[var(--text-primary)]">{completedSessions}</span>
          <span className="text-[7px] uppercase font-bold text-[var(--text-tertiary)]">Sesi</span>
        </div>
      </div>

      {/* Daily Target Summary Card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5 flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/10">
            <Award className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider">Total Hari Ini</h4>
            <p className="text-xs font-semibold text-[var(--text-tertiary)] mt-0.5">
              Target Fokus Harian: <span className="text-[var(--text-primary)] font-bold">{focusMinutesToday} / 60 Menit</span>
            </p>
          </div>
        </div>

        {focusMinutesToday >= 60 && (
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
        )}
      </div>

      {/* Celebrate overlay popup */}
      <AnimatePresence>
        {showCelebrate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-x-4 top-20 z-50 bg-emerald-600 text-white rounded-2xl p-4 flex items-center gap-3 shadow-2xl border border-emerald-500"
          >
            <BellRing className="w-6 h-6 animate-bounce shrink-0" />
            <div>
              <p className="text-xs font-black">Selamat! Sesi Fokus Selesai 🎉</p>
              <p className="text-[10px] text-emerald-100 font-semibold mt-0.5">Sesi fokus Anda berhasil dicatat.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
