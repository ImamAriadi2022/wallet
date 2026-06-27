"use client"

import { useState, useEffect } from "react"
import { breakpoints } from "./breakpoints"

type ScreenSize = "mobile" | "tablet" | "desktop" | "wide"

export function useResponsive() {
  const [screenSize, setScreenSize] = useState<ScreenSize>("desktop")

  useEffect(() => {
    function handleResize() {
      const w = window.innerWidth
      if (w >= breakpoints.wide) setScreenSize("wide")
      else if (w >= breakpoints.desktop) setScreenSize("desktop")
      else if (w >= breakpoints.tablet) setScreenSize("tablet")
      else setScreenSize("mobile")
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return {
    screenSize,
    isMobile: screenSize === "mobile",
    isTablet: screenSize === "tablet",
    isDesktop: screenSize === "desktop",
    isWide: screenSize === "wide",
    isMobileOrTablet: screenSize === "mobile" || screenSize === "tablet",
  }
}

export type { ScreenSize }
