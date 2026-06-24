"use client"

import React, { ReactNode } from "react"
import { AuthProvider, useAuth } from "./AuthContext"
import { FinanceProvider, useFinance } from "./FinanceContext"
import { TravelProvider, useTravel } from "./TravelContext"
import { TasksProvider, useTasks } from "./TasksContext"
import { WishlistProvider, useWishlist } from "./WishlistContext"
import { SocialProvider, useSocial } from "./SocialContext"
import { AdminProvider, useAdmin } from "./AdminContext"
import { NotificationsProvider, useNotifications } from "./NotificationsContext"
import { CampaignProvider, useCampaign } from "./CampaignContext"
import { LandingProvider, useLanding } from "./LandingContext"

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <FinanceProvider>
        <TravelProvider>
          <TasksProvider>
            <WishlistProvider>
              <SocialProvider>
                <AdminProvider>
                  <NotificationsProvider>
                    <CampaignProvider>
                      <LandingProvider>
                        {children}
                      </LandingProvider>
                    </CampaignProvider>
                  </NotificationsProvider>
                </AdminProvider>
              </SocialProvider>
            </WishlistProvider>
          </TasksProvider>
        </TravelProvider>
      </FinanceProvider>
    </AuthProvider>
  )
}

export function useApp() {
  const auth = useAuth()
  const finance = useFinance()
  const travel = useTravel()
  const tasks = useTasks()
  const wishlist = useWishlist()
  const social = useSocial()
  const admin = useAdmin()
  const notifications = useNotifications()
  const campaign = useCampaign()
  const landing = useLanding()

  return {
    // Auth state
    ...auth,
    // Finance state
    ...finance,
    // Travel state
    ...travel,
    // Tasks state
    ...tasks,
    // Wishlist state
    ...wishlist,
    // Social state
    ...social,
    // Admin state
    ...admin,
    // Notifications state
    ...notifications,
    // Campaign state
    ...campaign,
    // Landing state
    ...landing,
  }
}
