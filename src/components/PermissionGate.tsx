"use client"

import React, { ReactNode } from "react"
import { useApp } from "@/context/AppContext"
import { usePathname } from "next/navigation"

interface Props {
  children: ReactNode
}

export default function PermissionGate({ children }: Props) {
  const { currentUser } = useApp()
  const pathname = usePathname()
  const isAdmin = currentUser?.username === "admin"

  if (pathname?.startsWith("/admin") && !isAdmin) {
    return null
  }

  return <>{children}</>
}
