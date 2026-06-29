"use client"

import React, { ReactNode } from "react"
import { useAuth } from "./AuthContext"
import { useFinance } from "./FinanceContext"
import { useTravel } from "./TravelContext"
import { useTasks } from "./TasksContext"
import { useWishlist } from "./WishlistContext"
import { useSocial } from "./SocialContext"
import { useAdmin } from "./AdminContext"
import { useNotifications } from "./NotificationsContext"
import { useCampaign } from "./CampaignContext"
import { useLanding } from "./LandingContext"

export function AppProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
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
    ...auth,
    ...finance,
    ...travel,
    ...tasks,
    ...wishlist,
    ...social,
    ...admin,
    ...notifications,
    ...campaign,
    ...landing,
  }
}
