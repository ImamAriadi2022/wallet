import type { DeviceInfo } from "@/types"

export function detectDevice(): DeviceInfo {
  if (typeof window === "undefined") {
    return {
      platform: "Windows",
      browser: "Unknown",
      browserVersion: "",
      isPwaSupported: false,
      isStandalone: false,
      deviceType: "desktop",
      osVersion: "",
      isInstallSupported: false,
    }
  }

  const ua = navigator.userAgent

  let platform: DeviceInfo["platform"] = "Windows"
  if (/android/i.test(ua)) platform = "Android"
  else if (/iPad/i.test(ua)) platform = "iPadOS"
  else if (/iPhone|iPod/i.test(ua)) platform = "iOS"
  else if (/Mac/i.test(ua)) platform = "macOS"
  else if (/Linux/i.test(ua)) platform = "Linux"

  let browser = "Unknown"
  let browserVersion = ""
  if (/Edg/i.test(ua)) { browser = "Edge"; browserVersion = ua.match(/Edg\/(\d+)/)?.[1] || "" }
  else if (/Chrome/i.test(ua)) { browser = "Chrome"; browserVersion = ua.match(/Chrome\/(\d+)/)?.[1] || "" }
  else if (/Firefox/i.test(ua)) { browser = "Firefox"; browserVersion = ua.match(/Firefox\/(\d+)/)?.[1] || "" }
  else if (/Safari/i.test(ua)) { browser = "Safari"; browserVersion = ua.match(/Version\/(\d+)/)?.[1] || "" }

  const nav = window.navigator as Navigator & { standalone?: boolean }
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
  const isPwaSupported = "serviceWorker" in navigator && "beforeinstallprompt" in window

  let deviceType: DeviceInfo["deviceType"] = "desktop"
  if (/android/i.test(ua) && /mobile/i.test(ua)) deviceType = "mobile"
  else if (/android/i.test(ua)) deviceType = "tablet"
  else if (/iPad/i.test(ua)) deviceType = "tablet"
  else if (/iPhone|iPod/i.test(ua)) deviceType = "mobile"

  let osVersion = ""
  if (platform === "Windows") {
    const m = ua.match(/Windows NT (\d+\.?\d*)/)
    if (m) {
      const v = m[1]
      if (v === "10.0" && /Windows NT 10.0;.*ARM/.test(ua)) osVersion = "Windows 11"
      else if (v === "10.0") osVersion = "Windows 10"
      else if (v === "6.3") osVersion = "Windows 8.1"
      else if (v === "6.2") osVersion = "Windows 8"
      else osVersion = `Windows ${v}`
    }
  } else if (platform === "macOS") {
    const m = ua.match(/Mac OS X ([\d_]+)/)
    if (m) osVersion = `macOS ${m[1].replace(/_/g, ".")}`
  } else if (platform === "Android") {
    const m = ua.match(/Android ([\d.]+)/)
    if (m) osVersion = `Android ${m[1]}`
  } else if (platform === "iOS" || platform === "iPadOS") {
    const m = ua.match(/iPhone OS ([\d_]+)/) || ua.match(/iPad.*OS ([\d_]+)/) || ua.match(/CPU (?:iPhone )?OS ([\d_]+)/)
    if (m) osVersion = `iOS ${m[1].replace(/_/g, ".")}`
  }

  const isInstallSupported = checkInstallSupport(platform, browser)

  return { platform, browser, browserVersion, isPwaSupported, isStandalone, deviceType, osVersion, isInstallSupported }
}

export function getPlatformLabel(platform: DeviceInfo["platform"]): string {
  const labels: Record<DeviceInfo["platform"], string> = {
    Android: "Android",
    iOS: "iPhone",
    iPadOS: "iPad",
    Windows: "Windows",
    macOS: "macOS",
    Linux: "Linux",
  }
  return labels[platform]
}

export function getPlatformIcon(platform: DeviceInfo["platform"]): string {
  const icons: Record<DeviceInfo["platform"], string> = {
    Android: "Smartphone",
    iOS: "Smartphone",
    iPadOS: "Tablet",
    Windows: "Monitor",
    macOS: "Monitor",
    Linux: "Monitor",
  }
  return icons[platform]
}

export function checkInstallSupport(platform: DeviceInfo["platform"], browser: string): boolean {
  const supportedCombos: [DeviceInfo["platform"], string][] = [
    ["Android", "Chrome"],
    ["Android", "Edge"],
    ["Windows", "Chrome"],
    ["Windows", "Edge"],
    ["macOS", "Chrome"],
    ["macOS", "Edge"],
    ["Linux", "Chrome"],
    ["Linux", "Edge"],
  ]
  return supportedCombos.some(([p, b]) => p === platform && b === browser)
}

export function isIOS(platform: DeviceInfo["platform"]): boolean {
  return platform === "iOS" || platform === "iPadOS"
}
