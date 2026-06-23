"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, Download, Smartphone, ArrowRight, Loader2, X, Share2, Plus } from "lucide-react"
import { detectDevice } from "@/lib/deviceDetector"
import { trackInstallEvent } from "@/lib/installAnalytics"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

interface InstallModalProps {
  open: boolean
  onClose: () => void
  mode: "install" | "ios-wizard" | "guide"
  deferredPrompt?: BeforeInstallPromptEvent | null
}

const checklistItems = [
  "Memeriksa perangkat",
  "Menyiapkan aplikasi",
  "Mengaktifkan mode offline",
  "Menyelesaikan persiapan",
]

export default function InstallModal({ open, onClose, mode, deferredPrompt }: InstallModalProps) {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(-1)
  const [phase, setPhase] = useState<"preparing" | "ready" | "success" | "cancelled">("preparing")
  const [iosStep, setIosStep] = useState(0)
  const deviceInfo = detectDevice()

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setProgress(0)
        setCurrentStep(-1)
        setPhase("preparing")
        setIosStep(0)
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [open])

  // Progress animation for install mode
  useEffect(() => {
    if (!open || mode !== "install" || phase !== "preparing") return

    trackInstallEvent("INSTALL_STARTED", deviceInfo.platform, deviceInfo.browser)

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 2 + Math.floor(Math.random() * 4)
        if (next >= 100) {
          clearInterval(interval)
          return 100
        }
        return Math.min(next, 100)
      })
    }, 80)

    return () => clearInterval(interval)
  }, [open, mode, phase, deviceInfo.platform, deviceInfo.browser])

  // Update checklist step based on progress
  useEffect(() => {
    if (mode !== "install") return
    const step = Math.floor((progress / 100) * checklistItems.length)
    setCurrentStep(Math.min(step, checklistItems.length - 1))
  }, [progress, mode])

  // When progress reaches 100%, check for deferred prompt
  useEffect(() => {
    if (progress < 100 || mode !== "install") return

    const timer = setTimeout(() => {
      if (deferredPrompt) {
        setPhase("ready")
      } else {
        setPhase("cancelled")
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [progress, mode, deferredPrompt])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const result = await deferredPrompt.userChoice

    if (result.outcome === "accepted") {
      trackInstallEvent("INSTALL_COMPLETED", deviceInfo.platform, deviceInfo.browser)
      setPhase("success")
    } else {
      trackInstallEvent("INSTALL_CANCELLED", deviceInfo.platform, deviceInfo.browser)
      setPhase("cancelled")
    }
  }

  const handleIosNext = () => {
    if (iosStep < 2) {
      setIosStep(iosStep + 1)
    } else {
      trackInstallEvent("GUIDE_COMPLETED", deviceInfo.platform, deviceInfo.browser)
      onClose()
    }
  }

  const iosSteps = [
    {
      title: "Tekan tombol Share",
      desc: "Di Safari, tap ikon Share di bagian bawah layar",
      icon: <Share2 className="w-8 h-8" />,
    },
    {
      title: "Pilih Add to Home Screen",
      desc: "Gulir ke bawah dan pilih 'Add to Home Screen'",
      icon: <Plus className="w-8 h-8" />,
    },
    {
      title: "Tekan Add",
      desc: "Konfirmasi dengan menekan 'Add' di pojok kanan atas",
      icon: <Download className="w-8 h-8" />,
    },
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-[-30%] left-[-30%] w-[80%] h-[80%] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-zinc-800/50 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* iOS Wizard Mode */}
            {mode === "ios-wizard" && (
              <div className="relative z-10 text-center space-y-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto shadow-lg shadow-violet-600/25">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>

                {/* Step indicators */}
                <div className="flex justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        i === iosStep
                          ? "bg-violet-500 w-6"
                          : i < iosStep
                          ? "bg-emerald-500"
                          : "bg-zinc-700"
                      }`}
                    />
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={iosStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    {/* Phone mockup with illustration */}
                    <div className="mx-auto w-48 h-80 rounded-[2.5rem] border-4 border-zinc-800 bg-zinc-900 relative overflow-hidden shadow-xl">
                      {/* Notch */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-zinc-950 rounded-b-xl z-10" />
                      {/* Screen content */}
                      <div className="absolute inset-0 pt-6 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 rounded-2xl bg-violet-600/20 border border-violet-500/20 flex items-center justify-center mb-4">
                          {iosSteps[iosStep].icon}
                        </div>
                        <p className="text-white font-bold text-sm px-4">{iosSteps[iosStep].title}</p>
                        <p className="text-zinc-500 text-xs mt-2 px-6 text-center leading-relaxed">
                          {iosSteps[iosStep].desc}
                        </p>

                        {/* Visual cues */}
                        {iosStep === 0 && (
                          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-zinc-800 rounded-xl px-4 py-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                              <Share2 className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-xs text-zinc-400">Share</span>
                          </div>
                        )}
                        {iosStep === 1 && (
                          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-zinc-800 rounded-xl px-4 py-2">
                            <p className="text-xs text-zinc-300 flex items-center gap-2">
                              <Plus className="w-3.5 h-3.5 text-violet-400" />
                              Add to Home Screen
                            </p>
                          </div>
                        )}
                        {iosStep === 2 && (
                          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-zinc-800 rounded-xl px-6 py-2">
                            <p className="text-xs text-blue-400 font-bold">Add</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <button
                  onClick={handleIosNext}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 transition-all"
                >
                  {iosStep < 2 ? "Lanjut" : "Selesai"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Install Mode */}
            {mode === "install" && (
              <div className="relative z-10">
                {/* Preparing Phase */}
                {phase === "preparing" && (
                  <div className="text-center space-y-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto shadow-lg shadow-violet-600/25">
                      <Download className="w-8 h-8 text-white" />
                    </div>

                    <div>
                      <h2 className="text-xl font-black text-white mb-2">Menyiapkan Instalasi NEXAI</h2>
                    </div>

                    <div className="space-y-3">
                      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-zinc-500 font-mono">
                        <span>0%</span>
                        <span>25%</span>
                        <span>50%</span>
                        <span>75%</span>
                        <span>100%</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-left">
                      {checklistItems.map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: i <= currentStep ? 1 : 0.3, x: 0 }}
                          className="flex items-center gap-3 text-sm"
                        >
                          {i < currentStep ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          ) : i === currentStep ? (
                            <Loader2 className="w-5 h-5 text-violet-400 animate-spin shrink-0" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-zinc-700 shrink-0" />
                          )}
                          <span className={i <= currentStep ? "text-zinc-300" : "text-zinc-600"}>
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ready Phase - Prompt user */}
                {phase === "ready" && (
                  <div className="text-center space-y-6">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white mb-2">NEXAI Siap Dipasang</h2>
                      <p className="text-sm text-zinc-400">
                        Tekan tombol di bawah untuk memasang NEXAI ke perangkat Anda.
                      </p>
                    </div>
                    <button
                      onClick={handleInstall}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 transition-all"
                    >
                      <Download className="w-5 h-5" />
                      Install Sekarang
                    </button>
                    <button
                      onClick={onClose}
                      className="text-xs text-zinc-500 hover:text-zinc-400 transition-colors"
                    >
                      Nanti Saja
                    </button>
                  </div>
                )}

                {/* Success Phase */}
                {phase === "success" && (
                  <div className="text-center space-y-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto"
                    >
                      <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                    </motion.div>
                    <div>
                      <h2 className="text-xl font-black text-white mb-2">NEXAI Berhasil Dipasang</h2>
                      <p className="text-sm text-zinc-400">
                        Aplikasi siap digunakan. Selamat datang di NEXAI!
                      </p>
                    </div>
                    <a
                      href="/login"
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 transition-all"
                    >
                      Buka Workspace
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                )}

                {/* Cancelled Phase */}
                {phase === "cancelled" && (
                  <div className="text-center space-y-6">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center mx-auto">
                      <Download className="w-8 h-8 text-zinc-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white mb-2">Instalasi Dibatalkan</h2>
                      <p className="text-sm text-zinc-400">
                        Anda dapat menginstal NEXAI kapan saja melalui tombol Install.
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-3.5 rounded-xl text-sm font-bold transition-all"
                    >
                      Tutup
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Generic Guide Mode */}
            {mode === "guide" && (
              <div className="relative z-10 text-center space-y-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto shadow-lg shadow-amber-600/25">
                  <Download className="w-8 h-8 text-white" />
                </div>

                <div>
                  <h2 className="text-xl font-black text-white mb-2">Panduan Instalasi</h2>
                  <p className="text-sm text-zinc-400">
                    Browser Anda tidak mendukung instalasi langsung. Ikuti langkah-langkah berikut:
                  </p>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5 text-left space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">1</div>
                    <span className="text-sm text-zinc-300">Buka menu browser (⋮ atau ☰)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">2</div>
                    <span className="text-sm text-zinc-300">Pilih &ldquo;Install App&rdquo; atau &ldquo;Install&rdquo;</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">3</div>
                    <span className="text-sm text-zinc-300">Konfirmasi instalasi</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">4</div>
                    <span className="text-sm text-zinc-300">NEXAI siap digunakan</span>
                  </div>
                </div>

                <button
                  onClick={() => { onClose() }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 transition-all"
                >
                  Mengerti
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
