"use client"

import React, { ReactNode } from "react"
import { usePathname } from "next/navigation"
import Footer from "@/components/Footer"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"

interface Props {
  children: ReactNode
}

export default function WorkspaceRouter({ children }: Props) {
  const pathname = usePathname()

  const isPublicRoute = pathname?.startsWith("/travel/share") || pathname?.startsWith("/trust") ||
    pathname?.startsWith("/landing") || pathname === "/login" || pathname === "/register" ||
    pathname === "/forgot-password" || pathname?.startsWith("/admin/login")

  if (isPublicRoute) {
    return (
      <div className={cn("min-h-screen transition-colors duration-300 flex flex-col", colors.background.DEFAULT)}>
        {children}
        <Footer />
      </div>
    )
  }

  return <>{children}</>
}
