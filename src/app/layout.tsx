import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./global.css";
import { AppProviders } from "@/providers/AppProviders";
import ErrorTelemetry from "@/components/ErrorTelemetry";
import AppWrapper from "@/components/AppWrapper";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nexai | Kelola Aktivitas, Bangun Masa Depan",
  description:
    "Personal Productivity Operating System — Mengelola keuangan, tugas, proyek, dan aktivitas harian.",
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5F7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('nexai-theme');
    var mode = (stored === 'light' || stored === 'dark' || stored === 'system') ? stored : 'system';
    var isDark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    root.style.colorScheme = isDark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className={`${inter.variable} font-sans transition-theme scroll-smooth`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[var(--background)] text-[var(--text-primary)] antialiased selection:bg-[var(--accent-subtle)] selection:text-[var(--accent)] overflow-x-hidden min-h-screen">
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
