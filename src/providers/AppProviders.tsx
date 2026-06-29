"use client"

import React, { ReactNode, Suspense, lazy } from "react"
import { ThemeProvider } from "@/context/ThemeContext"
import { AuthProvider } from "@/context/AuthContext"
import { WorkspaceProvider } from "@/contexts/workspace"
import { SettingsProvider } from "@/contexts/settings"
import { NotificationsProvider } from "@/context/NotificationsContext"
import { CampaignProvider } from "@/context/CampaignContext"

const FinanceProvider = lazy(() => import("@/context/FinanceContext").then(m => ({ default: m.FinanceProvider })))
const TravelProvider = lazy(() => import("@/context/TravelContext").then(m => ({ default: m.TravelProvider })))
const TasksProvider = lazy(() => import("@/context/TasksContext").then(m => ({ default: m.TasksProvider })))
const WishlistProvider = lazy(() => import("@/context/WishlistContext").then(m => ({ default: m.WishlistProvider })))
const SocialProvider = lazy(() => import("@/context/SocialContext").then(m => ({ default: m.SocialProvider })))
const AdminProvider = lazy(() => import("@/context/AdminContext").then(m => ({ default: m.AdminProvider })))
const LandingProvider = lazy(() => import("@/context/LandingContext").then(m => ({ default: m.LandingProvider })))

function FeatureProviders({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <FinanceProvider>
        <TravelProvider>
          <TasksProvider>
            <WishlistProvider>
              <SocialProvider>
                <AdminProvider>
                  <LandingProvider>
                    {children}
                  </LandingProvider>
                </AdminProvider>
              </SocialProvider>
            </WishlistProvider>
          </TasksProvider>
        </TravelProvider>
      </FinanceProvider>
    </Suspense>
  )
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkspaceProvider>
          <SettingsProvider>
            <NotificationsProvider>
              <CampaignProvider>
                <FeatureProviders>
                  {children}
                </FeatureProviders>
              </CampaignProvider>
            </NotificationsProvider>
          </SettingsProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
