"use client"

import React, { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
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
  const { getNextCampaignForUser, logCampaignView, logReminderAction } = useApp()
  const pathname = usePathname()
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
    </div>
  )
})
