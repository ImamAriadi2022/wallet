import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import PWARegister from "@/components/PWARegister";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Wallet AI | Kelola Uang, Bangun Masa Depan",
  description:
    "Personal Finance, Wealth Tracker & Budget Planner - Mencatat pemasukan, pengeluaran, investasi, dan merencanakan masa depan keuangan.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wallet AI",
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
    <html lang="id" className={`${outfit.variable} font-sans transition-theme scroll-smooth`}>
      <body className="bg-background text-foreground antialiased selection:bg-violet-500/30 selection:text-violet-900 dark:selection:text-violet-100 overflow-x-hidden min-h-screen">
        <ThemeProvider>
          <AppProvider>
          <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
            <Navbar />

            {/* Main Content Area */}
            <main className="flex-1 min-h-screen md:pl-64 pb-28 md:pb-8 transition-all duration-300">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
                {children}
              </div>
            </main>
          </div>

          {/* PWA Register and Offline Banners */}
          <PWARegister />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
