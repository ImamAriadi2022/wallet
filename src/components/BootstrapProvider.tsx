"use client"

import React, { useEffect, ReactNode } from "react"

export default function BootstrapProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.add("dark")
    root.style.colorScheme = "dark"
    root.setAttribute("data-theme", "dark")
  }, [])

  return <>{children}</>
}
