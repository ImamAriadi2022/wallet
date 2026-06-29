import type { Metadata, Viewport } from "next";
import "./global.css";
import { AppProviders } from "@/providers/AppProviders";
import ErrorTelemetry from "@/components/ErrorTelemetry";
import AppWrapper from "@/components/AppWrapper";

export const metadata: Metadata = {
  title: "Nexai | Kelola Aktivitas, Bangun Masa Depan",
  description:
    "Personal Assistant - Mencatat tugas, pengingat, dan merencanakan masa depan keuangan.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "nexai",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="font-sans transition-theme scroll-smooth">
      <body className="bg-background text-foreground antialiased selection:bg-violet-500/30 selection:text-violet-900 dark:selection:text-violet-100 overflow-x-hidden min-h-screen">
        <AppProviders>
          <ErrorTelemetry />
          <AppWrapper>
            {children}
          </AppWrapper>
        </AppProviders>
      </body>
    </html>
  );
}
