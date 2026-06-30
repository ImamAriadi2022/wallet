"use client"

import React, { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import BootstrapProvider from "@/components/BootstrapProvider"
import AppInitializer from "@/components/AppInitializer"
import WorkspaceRouter from "@/components/WorkspaceRouter"
import AuthGate from "@/components/auth/AuthGate"
import PermissionGate from "@/components/PermissionGate"
import LockScreen from "@/components/auth/LockScreen"
import AppShell from "@/layouts/AppShell"

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const { isAuthReady, isLoggedIn, isUnlocked, hasLocalUnlockSetup, customPin, currentUser, unlockScreen } = useApp()
  const pathname = usePathname()
  const router = useRouter()

  const isPublicRoute = pathname?.startsWith("/travel/share") || pathname?.startsWith("/trust") ||
    pathname?.startsWith("/landing") || pathname === "/login" || pathname === "/register" ||
    pathname === "/forgot-password" || pathname?.startsWith("/admin/login") ||
    pathname?.startsWith("/wishlist/share")

  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password" || pathname === "/admin/login"

  useEffect(() => {
    if (typeof window !== "undefined") {
      const nav = window.navigator as Navigator & { standalone?: boolean }
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
      if (isStandalone && pathname?.startsWith("/landing")) {
        router.replace("/workspace")
      }
    }
  }, [pathname, router])

  useEffect(() => {
    if (!isAuthReady || isLoggedIn || isPublicRoute) return
    if (pathname === "/admin" || pathname === "/admin/") {
      router.replace("/admin/login")
    } else if (pathname === "/workspace" || pathname === "/workspace/") {
      router.replace("/login")
    } else if (pathname === "/") {
      router.replace("/landing")
    }
  }, [isAuthReady, isLoggedIn, pathname, isPublicRoute, router])

  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !isAuthRoute) return
    router.replace(pathname === "/admin/login" ? "/admin" : "/workspace")
  }, [isAuthReady, isLoggedIn, isAuthRoute, pathname, router])

  return (
    <BootstrapProvider>
      <AppInitializer ready={isAuthReady}>
        <WorkspaceRouter>
          {!isLoggedIn && isPublicRoute ? (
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
