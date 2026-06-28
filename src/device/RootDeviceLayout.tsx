"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { useResponsive } from "@/design-system/mobile/hooks/useResponsive"
import { useCategory, type CategoryId } from "@/context/CategoryContext"
import MobileLayout from "./mobile/MobileLayout"
import TabletLayout from "./tablet/TabletLayout"
import MobileFinanceWorkspace from "./mobile/finance/FinanceWorkspace"
import TabletFinanceWorkspace from "./tablet/finance/FinanceWorkspace"
import MobileProductivityWorkspace from "./mobile/productivity/ProductivityWorkspace"
import TabletProductivityWorkspace from "./tablet/productivity/ProductivityWorkspace"
import MobileTravelWorkspace from "./mobile/travel/TravelWorkspace"
import TabletTravelWorkspace from "./tablet/travel/TravelWorkspace"
import MobileWishlistWorkspace from "./mobile/wishlist/WishlistWorkspace"
import TabletWishlistWorkspace from "./tablet/wishlist/WishlistWorkspace"
import MobilePrivacyWorkspace from "./mobile/privacy/PrivacyWorkspace"
import TabletPrivacyWorkspace from "./tablet/privacy/PrivacyWorkspace"
import MobileCollaborationWorkspace from "./mobile/collaboration/CollaborationWorkspace"
import TabletCollaborationWorkspace from "./tablet/collaboration/CollaborationWorkspace"
import MobileAgendaWorkspace from "./mobile/agenda/AgendaWorkspace"
import TabletAgendaWorkspace from "./tablet/agenda/AgendaWorkspace"
import MobileHomePage from "./mobile/home/HomePage"
import TabletHomePage from "./tablet/home/HomePage"

const workspaceMap: Record<string, { mobile: React.ReactNode; tablet: React.ReactNode }> = {
  finance: { mobile: <MobileFinanceWorkspace />, tablet: <TabletFinanceWorkspace /> },
  productivity: { mobile: <MobileProductivityWorkspace />, tablet: <TabletProductivityWorkspace /> },
  travel: { mobile: <MobileTravelWorkspace />, tablet: <TabletTravelWorkspace /> },
  wishlist: { mobile: <MobileWishlistWorkspace />, tablet: <TabletWishlistWorkspace /> },
  privacy: { mobile: <MobilePrivacyWorkspace />, tablet: <TabletPrivacyWorkspace /> },
  collaboration: { mobile: <MobileCollaborationWorkspace />, tablet: <TabletCollaborationWorkspace /> },
  agenda: { mobile: <MobileAgendaWorkspace />, tablet: <TabletAgendaWorkspace /> },
}

export default function RootDeviceLayout({ children }: { children: React.ReactNode }) {
  const { isMobile, isTablet } = useResponsive()
  const { activeCategory, isInCategoryWorkspace } = useCategory()
  const pathname = usePathname()
  const isWorkspaceRoute = pathname === "/workspace"

  if (isMobile) {
    return (
      <MobileLayout>
        {isWorkspaceRoute && isInCategoryWorkspace
          ? getWorkspace("mobile", activeCategory)
          : isWorkspaceRoute
            ? <MobileHomePage />
            : children}
      </MobileLayout>
    )
  }

  if (isTablet) {
    return (
      <TabletLayout>
        {isWorkspaceRoute && isInCategoryWorkspace
          ? getWorkspace("tablet", activeCategory)
          : isWorkspaceRoute
            ? <TabletHomePage />
            : children}
      </TabletLayout>
    )
  }

  return <>{children}</>
}

function getWorkspace(device: "mobile" | "tablet", categoryId: CategoryId): React.ReactNode {
  const ws = workspaceMap[categoryId]
  if (!ws) return null
  return device === "mobile" ? ws.mobile : ws.tablet
}
