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
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[18px] max-w-md w-full p-6 shadow-[var(--shadow-modal)]"
            >
              <button
                onClick={() => setShowBrowserPrompt(false)}
                className="float-right text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>

              <div className="w-12 h-12 rounded-[12px] bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.75} />
              </div>

              <h3 className="text-base font-semibold mb-2 text-[var(--text-primary)]">
                Gunakan Google Chrome
              </h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                Untuk pengalaman instalasi dan performa terbaik, kami merekomendasikan
                menggunakan browser <span className="text-[var(--text-primary)] font-medium">Google Chrome</span>{" "}
                versi terbaru. Chrome mendukung penuh fitur PWA (Progressive Web App)
                sehingga proses instalasi dapat berjalan optimal.
              </p>

              <button
                onClick={handleBrowserPromptContinue}
                className="w-full py-2.5 rounded-[10px] nx-button-primary"
              >
                Lanjutkan
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="pt-16">
        <section className="px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div className="w-14 h-14 rounded-[14px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center mx-auto mb-6">
                <Download className="w-7 h-7 text-[var(--accent)]" strokeWidth={1.75} />
              </div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 text-[var(--text-primary)]">
                {download.headline || "Install NEXAI di Perangkat Anda"}
              </h1>
              <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
                {download.subheadline || "NEXAI adalah PWA — tidak perlu App Store atau Play Store."}
              </p>

              <motion.button
                onClick={handleCtaClick}
                whileTap={{ scale: 0.98 }}
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
                  isSupported
                    ? "nx-button-primary"
                    : "nx-button-secondary"
                }`}
              >
                {isSupported ? (
                  <>
                    <Download className="w-4 h-4" strokeWidth={1.75} />
                    {download.ctaText || "Install NEXAI"}
                  </>
                ) : (
                  <>
                    <Smartphone className="w-4 h-4" strokeWidth={1.75} />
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

        <section className="px-4 sm:px-6 max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 text-center shadow-[var(--shadow-card)]"
          >
            <h3 className="font-semibold text-base mb-2 text-[var(--text-primary)]">Akses Langsung</h3>
            <p className="text-[var(--text-secondary)] text-sm mb-4">
              NEXAI juga bisa diakses langsung melalui browser tanpa instalasi.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium text-sm transition-colors"
            >
              Buka NEXAI di Browser
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
