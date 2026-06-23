"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { useState, useEffect, useRef } from "react"
import LandingNavbar from "@/components/landing/LandingNavbar"
import InstallModal from "@/components/landing/InstallModal"
import { detectDevice, isIOS } from "@/lib/deviceDetector"
import { trackInstallEvent } from "@/lib/installAnalytics"
import { Smartphone, Monitor, Download, ArrowRight, Shield, CheckCircle2, ChevronDown, ChevronUp, Lock, Cpu, AlertCircle } from "lucide-react"
import Link from "next/link"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

type ModalMode = "install" | "ios-wizard" | "guide"

export default function LandingDownload() {
  const { landingContent } = useApp()
  const { download } = landingContent
  const [showFaqIndex, setShowFaqIndex] = useState<number | null>(null)
  const [deviceInfo, setDeviceInfo] = useState(detectDevice())
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<ModalMode>("install")

  useEffect(() => {
    const info = detectDevice()
    setDeviceInfo(info)

    trackInstallEvent("INSTALL_PAGE_VISITED", info.platform, info.browser)

    if (info.isInstallSupported) {
      trackInstallEvent("INSTALL_SUPPORTED", info.platform, info.browser)
    } else {
      trackInstallEvent("INSTALL_UNSUPPORTED", info.platform, info.browser)
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      deferredPrompt.current = e as BeforeInstallPromptEvent
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstall)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
    }
  }, [])

  const isSupported = deviceInfo.isInstallSupported
  const isIosDevice = isIOS(deviceInfo.platform)

  const handleCtaClick = () => {
    if (isSupported) {
      setModalMode("install")
    } else if (isIosDevice) {
      setModalMode("ios-wizard")
      trackInstallEvent("GUIDE_OPENED", deviceInfo.platform, deviceInfo.browser)
    } else {
      setModalMode("guide")
      trackInstallEvent("GUIDE_OPENED", deviceInfo.platform, deviceInfo.browser)
    }
    setModalOpen(true)
  }

  const trustItems = [
    { icon: <Shield className="w-5 h-5" />, text: "Data tetap di perangkat Anda" },
    { icon: <Lock className="w-5 h-5" />, text: "Admin tidak dapat membaca data pribadi" },
    { icon: <Cpu className="w-5 h-5" />, text: "AI hanya berjalan dengan izin Anda" },
  ]

  const icon = deviceInfo.deviceType === "mobile" || deviceInfo.deviceType === "tablet"
    ? <Smartphone className="w-6 h-6 text-violet-400" />
    : <Monitor className="w-6 h-6 text-violet-400" />

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <InstallModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        deferredPrompt={deferredPrompt.current}
      />

      <main className="pt-16">
        {/* Hero */}
        <section className="relative overflow-hidden px-4 py-20 sm:py-28">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[150px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />

          <div className="max-w-3xl mx-auto text-center relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-violet-600/25">
                <Download className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
                {download.headline || "Install NEXAI di Perangkat Anda"}
              </h1>
              <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-8">
                {download.subheadline || "NEXAI adalah PWA — tidak perlu App Store atau Play Store."}
              </p>

              <motion.button
                onClick={handleCtaClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className={`inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold shadow-lg transition-all ${
                  isSupported
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-violet-600/25 text-white"
                    : "bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white"
                }`}
              >
                {isSupported ? (
                  <>
                    <Download className="w-5 h-5" />
                    {download.ctaText || "Install NEXAI"}
                  </>
                ) : (
                  <>
                    <Smartphone className="w-5 h-5" />
                    Panduan Instalasi
                  </>
                )}
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* Device Status Card */}
        <section className="px-4 max-w-4xl mx-auto -mt-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center">
                  {icon}
                </div>
                <div>
                  <p className="text-xs text-zinc-500 font-medium">Perangkat Anda</p>
                  <p className="font-bold text-white">{deviceInfo.osVersion || "Perangkat"}</p>
                  <p className="text-xs text-zinc-500">{deviceInfo.browser}</p>
                </div>
              </div>

              {isSupported ? (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400">Instalasi Langsung Didukung</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-400">Membutuhkan Instalasi Manual</span>
                </div>
              )}
            </div>
          </motion.div>
        </section>

        {/* Trust Message */}
        {download.trustMessage && (
          <section className="px-4 max-w-4xl mx-auto mb-20">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-zinc-900/30 border border-zinc-800/30 rounded-3xl p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                  <Shield className="w-6 h-6 text-violet-400" />
                </div>
                <div className="space-y-3">
                  {trustItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-zinc-400">
                      <div className="text-violet-400">{item.icon}</div>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* FAQ */}
        {download.faqs && download.faqs.length > 0 && (
          <section className="px-4 max-w-3xl mx-auto mb-20">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl font-black text-center mb-10">Pertanyaan Umum</h2>
              <div className="space-y-3">
                {download.faqs.map((faq, i) => (
                  <div
                    key={faq.id}
                    className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl overflow-hidden"
                  >
                    <button
                      onClick={() => setShowFaqIndex(showFaqIndex === i ? null : i)}
                      className="w-full flex items-center justify-between p-5 text-left"
                    >
                      <span className="font-bold text-sm">{faq.question}</span>
                      {showFaqIndex === i ? (
                        <ChevronUp className="w-4 h-4 text-zinc-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                      )}
                    </button>
                    {showFaqIndex === i && (
                      <div className="px-5 pb-5">
                        <p className="text-sm text-zinc-400 leading-relaxed">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </section>
        )}

        {/* Browser CTA */}
        <section className="px-4 max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-zinc-900/30 border border-zinc-800/30 rounded-3xl p-8 text-center"
          >
            <h3 className="font-bold text-lg mb-2">Akses Langsung</h3>
            <p className="text-zinc-400 text-sm mb-4">
              NEXAI juga bisa diakses langsung melalui browser tanpa instalasi.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-medium text-sm"
            >
              Buka NEXAI di Browser
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
