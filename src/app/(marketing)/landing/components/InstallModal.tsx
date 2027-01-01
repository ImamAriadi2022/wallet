"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, Download, Smartphone, ArrowRight, Loader2, X, Share2, Plus, Monitor } from "lucide-react"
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

type InstallPhase = "preparing" | "installing" | "success" | "cancelled"

export default function InstallModal({ open, onClose, mode, deferredPrompt }: InstallModalProps) {
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(-1)
  const [phase, setPhase] = useState<InstallPhase>("preparing")
  const [iosStep, setIosStep] = useState(0)
  const [closeFallback, setCloseFallback] = useState(false)
  const [countdown, setCountdown] = useState(5)
  const deviceInfo = detectDevice()

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setProgress(0)
        setCurrentStep(-1)
        setPhase("preparing")
        setIosStep(0)
        setCloseFallback(false)
        setCountdown(5)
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

  // When progress reaches 100%, auto-trigger the install prompt
  useEffect(() => {
    if (progress < 100 || mode !== "install" || phase !== "preparing") return

    const timer = setTimeout(async () => {
      if (deferredPrompt) {
        setPhase("installing")
        try {
          await deferredPrompt.prompt()
          const result = await deferredPrompt.userChoice
          if (result.outcome === "accepted") {
            trackInstallEvent("INSTALL_COMPLETED", deviceInfo.platform, deviceInfo.browser)
            setPhase("success")
          } else {
            trackInstallEvent("INSTALL_CANCELLED", deviceInfo.platform, deviceInfo.browser)
            setPhase("cancelled")
          }
        } catch {
          setPhase("cancelled")
        }
      } else {
        setPhase("cancelled")
      }
    }, 800)

    return () => clearTimeout(timer)
  }, [progress, mode, phase, deferredPrompt, deviceInfo.platform, deviceInfo.browser])

  // Countdown + auto close tab on success
  useEffect(() => {
    if (phase !== "success" || closeFallback) return

    if (countdown <= 0) {
      // Attempt to close the browser tab
      try {
        window.open("", "_self")
        window.close()
      } catch {
        // ignore
      }
      // If still open after 1.5s, show fallback
      setTimeout(() => {
        setCloseFallback(true)
      }, 1500)
      return
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [phase, countdown, closeFallback])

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
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="w-full max-w-md bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[18px] p-8 shadow-[var(--shadow-modal)] relative overflow-hidden"
          >
            {/* Close button — hidden during success countdown */}
            {phase !== "success" && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 p-2 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}

            {/* iOS Wizard Mode */}
            {mode === "ios-wizard" && (
              <div className="relative z-10 text-center space-y-6">
                <div className="w-14 h-14 rounded-[14px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center mx-auto">
                  <Smartphone className="w-7 h-7 text-[var(--accent)]" strokeWidth={1.75} />
                </div>

                {/* Step indicators */}
                <div className="flex justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`h-2 rounded-full transition-all ${
                        i === iosStep
                          ? "bg-[var(--accent)] w-6"
                          : i < iosStep
                          ? "bg-[var(--success)] w-2"
                          : "bg-[var(--separator)] w-2"
                      }`}
                    />
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={iosStep}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="space-y-6"
                  >
                    {/* Phone mockup with illustration */}
                    <div className="mx-auto w-48 h-80 rounded-[2.25rem] border-4 border-[var(--separator)] bg-[var(--surface-secondary)] relative overflow-hidden shadow-[var(--shadow-elevated)]">
                      {/* Notch */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-[var(--border)] rounded-b-xl z-10" />
                      {/* Screen content */}
                      <div className="absolute inset-0 pt-6 flex flex-col items-center justify-center">
                        <div className="w-14 h-14 rounded-[14px] bg-[var(--accent-subtle)] border border-[var(--border)] text-[var(--accent)] flex items-center justify-center mb-4">
                          {iosSteps[iosStep].icon}
                        </div>
                        <p className="text-[var(--text-primary)] font-semibold text-sm px-4">{iosSteps[iosStep].title}</p>
                        <p className="text-[var(--text-secondary)] text-xs mt-2 px-6 text-center leading-relaxed">
                          {iosSteps[iosStep].desc}
                        </p>

                        {/* Visual cues */}
                        {iosStep === 0 && (
                          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-3.5 py-2">
                            <div className="w-7 h-7 rounded-[8px] bg-[var(--info)] flex items-center justify-center">
                              <Share2 className="w-3.5 h-3.5 text-white" strokeWidth={1.75} />
                            </div>
                            <span className="text-xs text-[var(--text-secondary)]">Share</span>
                          </div>
                        )}
                        {iosStep === 1 && (
                          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-3.5 py-2">
                            <p className="text-xs text-[var(--text-primary)] flex items-center gap-1.5 whitespace-nowrap">
                              <Plus className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                              Add to Home Screen
                            </p>
                          </div>
                        )}
                        {iosStep === 2 && (
                          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-5 py-2">
                            <p className="text-xs text-[var(--info)] font-semibold">Add</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <button
                  onClick={handleIosNext}
                  className="w-full nx-button-primary py-3"
                >
                  {iosStep < 2 ? "Lanjut" : "Selesai"}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}

            {/* Install Mode */}
            {mode === "install" && (
              <div className="relative z-10">
                {/* Preparing Phase — Progress + Checklist */}
                {phase === "preparing" && (
                  <div className="text-center space-y-6">
                    <div className="w-14 h-14 rounded-[14px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center mx-auto">
                      <Download className="w-7 h-7 text-[var(--accent)]" strokeWidth={1.75} />
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">Menyiapkan Instalasi NEXAI</h2>
                      <p className="text-sm text-[var(--text-secondary)]">Mohon tunggu, sedang menyiapkan perangkat Anda...</p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="w-full h-1.5 bg-[var(--surface-secondary)] rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-[var(--accent)] rounded-full"
                          style={{ width: `${progress}%` }}
                          layout
                        />
                      </div>
                      <div className="flex justify-between text-xs text-[var(--text-tertiary)] tabular-nums">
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
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: i <= currentStep ? 1 : 0.4, x: 0 }}
                          className="flex items-center gap-3 text-sm"
                        >
                          {i < currentStep ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" strokeWidth={1.75} />
                          ) : i === currentStep ? (
                            <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" strokeWidth={1.75} />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-[var(--separator)] shrink-0" />
                          )}
                          <span className={i <= currentStep ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]"}>
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Installing Phase — Waiting for user to confirm native prompt */}
                {phase === "installing" && (
                  <div className="text-center space-y-6">
                    <motion.div
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      className="w-16 h-16 rounded-[16px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center mx-auto"
                    >
                      <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" strokeWidth={1.75} />
                    </motion.div>

                    <div>
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">Menginstal NEXAI...</h2>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Konfirmasi pemasangan di dialog yang muncul dari browser Anda.
                      </p>
                    </div>

                    {/* Animated dots */}
                    <div className="flex justify-center gap-2">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                          className="w-2 h-2 rounded-full bg-[var(--accent)]"
                        />
                      ))}
                    </div>

                    <p className="text-xs text-[var(--text-tertiary)]">
                      Dialog install akan muncul dari browser...
                    </p>
                  </div>
                )}

                {/* Success Phase — Auto close tab */}
                {phase === "success" && (
                  <div className="text-center space-y-6">
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="w-20 h-20 rounded-[20px] bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center mx-auto"
                    >
                      <CheckCircle2 className="w-10 h-10 text-[var(--success)]" strokeWidth={1.75} />
                    </motion.div>

                    <div>
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">NEXAI Berhasil Dipasang!</h2>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {!closeFallback
                          ? `Menutup tab secara otomatis dalam ${countdown} detik...`
                          : "Silakan tutup tab ini dan buka NEXAI dari layar beranda."}
                      </p>
                    </div>

                    {!closeFallback ? (
                      <>
                        {/* Countdown ring */}
                        <div className="relative w-20 h-20 mx-auto">
                          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
                            <circle cx="36" cy="36" r="30" fill="none" stroke="var(--border)" strokeWidth="4" />
                            <motion.circle
                              cx="36" cy="36" r="30" fill="none"
                              stroke="var(--accent)" strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray={2 * Math.PI * 30}
                              initial={false}
                              animate={{ strokeDashoffset: 2 * Math.PI * 30 * (1 - countdown / 5) }}
                              transition={{ duration: 1, ease: "linear" }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <motion.span
                              key={countdown}
                              initial={{ scale: 1.15, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums"
                            >
                              {countdown}
                            </motion.span>
                          </div>
                        </div>

                        <div className="flex items-center justify-center gap-2 text-sm text-[var(--text-tertiary)]">
                          <Monitor className="w-4 h-4" strokeWidth={1.75} />
                          <span>Mengalihkan ke NEXAI...</span>
                        </div>
                      </>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3"
                      >
                        <p className="text-xs text-[var(--text-tertiary)]">
                          Browser tidak dapat menutup tab secara otomatis.
                        </p>
                        <button
                          onClick={() => window.close()}
                          className="w-full nx-button-secondary py-2.5"
                        >
                          <X className="w-4 h-4" strokeWidth={1.75} />
                          Tutup Tab Ini
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* Cancelled Phase */}
                {phase === "cancelled" && (
                  <div className="text-center space-y-6">
                    <div className="w-14 h-14 rounded-[14px] bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center mx-auto">
                      <Download className="w-7 h-7 text-[var(--text-secondary)]" strokeWidth={1.75} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">Instalasi Dibatalkan</h2>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Anda dapat menginstal NEXAI kapan saja melalui tombol Install.
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="w-full nx-button-secondary py-3"
                    >
                      Tutup
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Generic Guide Mode */}
            {mode === "guide" && (
              <div className="relative z-10 text-center space-y-6">
                <div className="w-14 h-14 rounded-[14px] bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center mx-auto">
                  <Download className="w-7 h-7 text-[var(--warning)]" strokeWidth={1.75} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5">Panduan Instalasi</h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Browser Anda tidak mendukung instalasi langsung. Ikuti langkah-langkah berikut:
                  </p>
                </div>

                <div className="bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[14px] p-5 text-left space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)] shrink-0">1</div>
                    <span className="text-sm text-[var(--text-primary)]">Buka menu browser (⋮ atau ☰)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)] shrink-0">2</div>
                    <span className="text-sm text-[var(--text-primary)]">Pilih &ldquo;Install App&rdquo; atau &ldquo;Install&rdquo;</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)] shrink-0">3</div>
                    <span className="text-sm text-[var(--text-primary)]">Konfirmasi instalasi</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)] shrink-0">4</div>
                    <span className="text-sm text-[var(--text-primary)]">NEXAI siap digunakan</span>
                  </div>
                </div>

                <button
                  onClick={() => { onClose() }}
                  className="w-full nx-button-primary py-3"
                >
                  Mengerti
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
