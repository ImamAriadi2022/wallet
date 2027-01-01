"use client"

import React, { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import BootstrapProvider from "@/components/BootstrapProvider"
import AppInitializer from "@/components/AppInitializer"
import WorkspaceRouter from "@/components/WorkspaceRouter"
import AuthGate from "@/components/auth/AuthGate"
import PermissionGate from "@/components/PermissionGate"
import LockScreen from "@/components/auth/LockScreen"
import AppShell from "@/layouts/AppShell"
import { isHiddenRoute } from "@/shared/constants/featureVisibility"

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const { isAuthReady, isLoggedIn, isUnlocked, hasLocalUnlockSetup, customPin, currentUser, unlockScreen } = useApp()
  const pathname = usePathname()
  const router = useRouter()

  const isPublicRoute = pathname?.startsWith("/travel/share") || pathname?.startsWith("/trust") ||
    pathname?.startsWith("/landing") || pathname === "/login" || pathname === "/register" ||
    pathname === "/forgot-password" || pathname?.startsWith("/admin/login") ||
    pathname?.startsWith("/wishlist/share")

  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password" || pathname === "/admin/login"
  const isLandingRoute = pathname === "/landing" || pathname?.startsWith("/landing/")

  const [isPwaStandalone, setIsPwaStandalone] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const nav = window.navigator as Navigator & { standalone?: boolean }
    const params = new URLSearchParams(window.location.search)
    const isStandalone =
      params.get("source") === "pwa" ||
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      nav.standalone === true
    setIsPwaStandalone(isStandalone)
  }, [])

  // In PWA standalone mode, landing page is inaccessible:
  // use hard replace to avoid stale Workbox/Next.js frontend nav cache
  useEffect(() => {
    if (!isAuthReady || !isPwaStandalone) return
    if (isLandingRoute || pathname === "/") {
      window.location.replace(isLoggedIn ? "/workspace" : "/login")
    }
  }, [isAuthReady, isPwaStandalone, isLoggedIn, isLandingRoute, pathname])

  useEffect(() => {
    if (!isAuthReady || isLoggedIn || isPublicRoute || isPwaStandalone) return
    if (pathname === "/admin" || pathname === "/admin/") {
      router.replace("/admin/login")
    } else if (pathname === "/workspace" || pathname === "/workspace/") {
      router.replace("/login")
    } else if (pathname === "/") {
      router.replace("/landing")
    }
  }, [isAuthReady, isLoggedIn, pathname, isPublicRoute, isPwaStandalone, router])

  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !isAuthRoute) return
    router.replace(pathname === "/admin/login" ? "/admin" : "/workspace")
  }, [isAuthReady, isLoggedIn, isAuthRoute, pathname, router])

  // Auto-redirect hidden non-core routes to /workspace
  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !pathname) return
    if (isHiddenRoute(pathname)) {
      router.replace("/workspace")
    }
  }, [isAuthReady, isLoggedIn, pathname, router])

  // Prevent landing page flash while redirecting in PWA standalone mode
  const blockLandingInPwa = isPwaStandalone && (isLandingRoute || pathname === "/")

  return (
    <BootstrapProvider>
      <AppInitializer ready={isAuthReady}>
        <WorkspaceRouter>
          {blockLandingInPwa ? null : !isLoggedIn && isPublicRoute ? (
            children
          ) : !isLoggedIn ? (
            <AuthGate />
          ) : isLoggedIn && !isUnlocked && hasLocalUnlockSetup ? (
            <LockScreen
              userName={currentUser?.name || ""}
              userAvatar={currentUser?.avatar || ""}
              customPin={customPin}
              hasLocalUnlockSetup={hasLocalUnlockSetup}
              onUnlock={unlockScreen}
            />
          ) : (
            <PermissionGate>
              <AppShell>
                {children}
              </AppShell>
            </PermissionGate>
          )}
        </WorkspaceRouter>
      </AppInitializer>
    </BootstrapProvider>
  )
}
