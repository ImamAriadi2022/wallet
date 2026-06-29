"use client"

import React, { useState, useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldAlert, Sparkles } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import Navbar from "@/components/Navbar"
import TopNavbar from "@/components/TopNavbar"
import PWARegister from "@/components/PWARegister"
import EngagementPopup from "@/components/EngagementPopup"
import CampaignBanner from "@/components/CampaignBanner"
import Footer from "@/components/Footer"
import ErrorBoundary from "@/components/ErrorBoundary"
import { CategoryProvider } from "@/context/CategoryContext"
import RootDeviceLayout from "@/device/RootDeviceLayout"
import { useResponsive } from "@/design-system/mobile/hooks/useResponsive"

export default React.memo(function AppShell({ children }: { children: React.ReactNode }) {
  const { aiQuotaModal, setAIQuotaModal, getNextCampaignForUser, logCampaignView, logReminderAction } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const { isMobileOrTablet } = useResponsive()
  const currentUser = useApp().currentUser
  const currentUsername = currentUser?.username || ""

  const [showCampaignPopup, setShowCampaignPopup] = useState(false)
  const hasShownPopupThisSession = useRef(false)

  useEffect(() => {
    if (pathname !== "/admin") {
      const timer = setTimeout(() => {
        if (!hasShownPopupThisSession.current) {
          hasShownPopupThisSession.current = true
          setShowCampaignPopup(true)
        }
      }, 5000)
      return () => clearTimeout(timer)
    } else {
      setShowCampaignPopup(false)
    }
  }, [pathname])

  useEffect(() => {
    if (pathname === "/admin" || !currentUsername) return
    const checkSchedule = () => {
      const now = new Date()
      const h = now.getHours().toString().padStart(2, "0")
      const m = now.getMinutes().toString().padStart(2, "0")
      const time = `${h}:${m}`
      const reminderTimes = ["12:00", "21:00"]
      if (reminderTimes.includes(time) && !hasShownPopupThisSession.current) {
        const campaign = getNextCampaignForUser(currentUsername)
        if (campaign) {
          hasShownPopupThisSession.current = true
          logCampaignView(campaign.id)
          logReminderAction(campaign.id, currentUsername, "SENT")
          setShowCampaignPopup(true)
        }
      }
    }
    const interval = setInterval(checkSchedule, 60000)
    return () => clearInterval(interval)
  }, [pathname, currentUsername, getNextCampaignForUser, logCampaignView, logReminderAction])

  if (isMobileOrTablet && pathname !== "/admin") {
    return (
      <CategoryProvider>
        <RootDeviceLayout>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </RootDeviceLayout>
        <PWARegister showInstallPrompt={false} />
        <AnimatePresence>
          {showCampaignPopup && (
            <EngagementPopup onClose={() => setShowCampaignPopup(false)} />
          )}
        </AnimatePresence>
      </CategoryProvider>
    )
  }

  return (
    <div className={cn("min-h-screen flex flex-col md:flex-row transition-colors duration-300", colors.background.DEFAULT)}>
      {pathname !== "/admin" && (
        <React.Suspense fallback={null}>
          <Navbar />
        </React.Suspense>
      )}

      <div className={`flex-1 flex flex-col min-h-screen ${pathname !== "/admin" ? "md:pl-64" : ""} transition-all duration-300`}>
        {pathname !== "/admin" && <TopNavbar />}
        {pathname !== "/admin" && <CampaignBanner />}
        <main className="flex-1 pb-28 md:pb-8">
          <div className={pathname !== "/admin" ? "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10" : "w-full"}>
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </div>
        </main>
        {pathname !== "/admin" && <Footer />}
      </div>

      <PWARegister showInstallPrompt={false} />

      <AnimatePresence>
        {showCampaignPopup && (
          <EngagementPopup onClose={() => setShowCampaignPopup(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aiQuotaModal && aiQuotaModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn("w-full max-w-md border p-6 space-y-6", radius["3xl"], shadows["2xl"], colors.background.card, colors.border.DEFAULT)}
            >
              <div className="flex items-center gap-3">
                <div className={cn("w-12 h-12 bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0", radius["2xl"])}>
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className={cn("text-sm font-black", colors.text.primary)}>
                    ⚠ Kuota AI Hari Ini Habis
                  </h3>
                  <p className={cn("text-[10px] font-bold uppercase tracking-wider mt-0.5", colors.text.secondary)}>
                    Paket Anda: {aiQuotaModal.plan}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <p className={cn("text-xs leading-relaxed font-semibold", colors.text.secondary)}>
                  Anda telah menggunakan seluruh kuota AI hari ini. Kuota akan diperbarui otomatis besok.
                </p>

                <div className={cn("border p-4 space-y-2", radius["2xl"], colors.background.sidebar, colors.border.light)}>
                  <div className={cn("flex justify-between items-center text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>
                    <span>Penggunaan Hari Ini</span>
                    <span className={cn(colors.text.primary)}>
                      {aiQuotaModal.used} / {aiQuotaModal.limit} Requests
                    </span>
                  </div>
                  <div className={cn("w-full h-2.5 overflow-hidden", radius.full, colors.background.sidebar)}>
                    <div className={cn("bg-gradient-to-r from-amber-500 to-orange-500 h-full", radius.full)} style={{ width: `${Math.min(100, (aiQuotaModal.used / aiQuotaModal.limit) * 100)}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                {aiQuotaModal.plan === "FREE" && (
                  <button
                    onClick={() => {
                      setAIQuotaModal(null)
                      router.push("/billing")
                    }}
                    className={cn("flex-1 nx-btn-primary nx-btn-primary-glow py-3 text-xs font-bold transition-all flex items-center justify-center gap-1.5", radius.xl, colors.text.inverse)}
                  >
                    <Sparkles className="w-4 h-4" />
                    Upgrade ke Pro
                  </button>
                )}
                <button
                  onClick={() => setAIQuotaModal(null)}
                  className={cn("flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 py-3 text-xs font-bold transition-all", radius.xl, colors.text.secondary)}
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
})
