"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import Navbar from "@/components/Navbar"
import TopNavbar from "@/components/TopNavbar"
import CampaignBanner from "@/components/CampaignBanner"
import Footer from "@/components/Footer"
import ErrorBoundary from "@/components/ErrorBoundary"

export default function UserShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("min-h-screen flex flex-col md:flex-row transition-colors duration-300", colors.background.DEFAULT)}>
      <React.Suspense fallback={null}>
        <Navbar />
      </React.Suspense>

      <div className="flex-1 flex flex-col min-h-screen md:pl-64 transition-all duration-300">
        <TopNavbar />
        <CampaignBanner />
        <main className="flex-1 pb-28 md:pb-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
