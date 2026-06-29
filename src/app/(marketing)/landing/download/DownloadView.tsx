"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Download, Smartphone, ArrowRight, Globe, X } from "lucide-react"
import Link from "next/link"
import LandingNavbar from "../components/LandingNavbar"
import InstallModal from "../components/InstallModal"
import { detectDevice, isIOS } from "@/lib/deviceDetector"
import { trackInstallEvent } from "@/lib/installAnalytics"
import DeviceStatusCard from "./components/DeviceStatusCard"
import TrustMessage from "./components/TrustMessage"
import DownloadFAQ from "./components/DownloadFAQ"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

type ModalMode = "install" | "ios-wizard" | "guide"

export default function DownloadView() {
  const { landingContent } = useApp()
  const { download } = landingContent
  const [deviceInfo, setDeviceInfo] = useState(detectDevice())
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<ModalMode>("install")
  const [showBrowserPrompt, setShowBrowserPrompt] = useState(false)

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
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
  }, [])

  const isSupported = deviceInfo.isInstallSupported
  const isIosDevice = isIOS(deviceInfo.platform)

  const handleCtaClick = () => {
    setShowBrowserPrompt(true)
  }

  const handleBrowserPromptContinue = () => {
    setShowBrowserPrompt(false)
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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <InstallModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        deferredPrompt={deferredPrompt}
      />

      <AnimatePresence>
        {showBrowserPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl"
            >
              <button
                onClick={() => setShowBrowserPrompt(false)}
                className="float-right text-zinc-500 hover:text-zinc-300 transition-colors"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-14 h-14 rounded-xl bg-violet-600/20 flex items-center justify-center mb-4">
                <Globe className="w-7 h-7 text-violet-400" />
              </div>

              <h3 className="text-lg font-bold mb-2 text-white">
                Gunakan Google Chrome
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Untuk pengalaman instalasi dan performa terbaik, kami merekomendasikan
                menggunakan browser <span className="text-white font-medium">Google Chrome</span>{" "}
                versi terbaru. Chrome mendukung penuh fitur PWA (Progressive Web App)
                sehingga proses instalasi dapat berjalan optimal.
              </p>

              <button
                onClick={handleBrowserPromptContinue}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="pt-16">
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
                className={`inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-bold shadow-lg transition-all cursor-pointer ${
                  isSupported
                    ? "nx-btn-primary nx-btn-primary-glow text-white"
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

        <DeviceStatusCard deviceInfo={deviceInfo} />

        {download.trustMessage && <TrustMessage />}

        {download.faqs && download.faqs.length > 0 && <DownloadFAQ faqs={download.faqs} />}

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
