import type { MetadataRoute } from "next"
import { headers } from "next/headers"

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const headersList = await headers()
  const host = headersList.get("host") || ""
  const isAdmin = host.startsWith("admin.") || host.includes("admin")

  if (isAdmin) {
    return {
      name: "Nexai Admin",
      short_name: "Nexai Admin",
      description: "Admin Console — NEXAI OS",
      start_url: "/admin/login",
      display: "standalone",
      background_color: "#09090b",
      theme_color: "#7c3aed",
      icons: [
        { src: "/admin-icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
        { src: "/admin-icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      ],
    }
  }

  return {
    name: "Nexai",
    short_name: "Nexai",
    description: "Personal assistant",
    start_url: "/workspace?source=pwa",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#7c3aed",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
