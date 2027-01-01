"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Menu, X, Download, Sun, Moon, Monitor } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "@/context/ThemeContext"

const navLinks = [
  { href: "/landing", label: "Beranda" },
  { href: "/landing/features", label: "Fitur" },
  { href: "/landing/philosophy", label: "Filosofi" },
  { href: "/landing/developer", label: "Developer" },
  { href: "/landing/download", label: "Download" },
  { href: "/landing/contact", label: "Kontak" },
]

export default function LandingNavbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { theme, resolvedTheme, setTheme } = useTheme()

  const cycleTheme = () => {
    const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system"
    setTheme(next)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--surface)]/85 backdrop-blur-md border-b border-[var(--border)] transition-colors duration-150">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/landing" className="flex items-center gap-2.5">
            <Image
              src="/assets/logonexai.webp"
              alt="NEXAI"
              width={30}
              height={30}
              className="w-[30px] h-[30px] object-cover rounded-[8px] border border-[var(--border)]"
            />
            <span className="font-semibold text-[var(--text-primary)] text-[16px] tracking-tight">NexAI</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/landing" && pathname?.startsWith(link.href))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors ${
                    isActive
                      ? "text-[var(--accent)] bg-[var(--accent-subtle)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title={`Tema: ${theme === "system" ? `System (${resolvedTheme})` : theme} — klik untuk ganti`}
              aria-label="Ganti Tema"
            >
              {theme === "system" ? (
                <Monitor className="w-4 h-4" strokeWidth={1.75} />
              ) : resolvedTheme === "dark" ? (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>

            <Link
              href="/landing/download"
              className="flex items-center gap-1.5 nx-button-primary px-4 py-2 text-[13px]"
            >
              <Download className="w-4 h-4" strokeWidth={1.75} />
              Install
            </Link>
          </div>

          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={cycleTheme}
              className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              aria-label="Ganti Tema"
            >
              {theme === "system" ? (
                <Monitor className="w-4 h-4" strokeWidth={1.75} />
              ) : resolvedTheme === "dark" ? (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/landing" && pathname?.startsWith(link.href))
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3.5 py-2.5 rounded-[10px] text-[14px] font-medium transition-colors ${
                      isActive
                        ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
              <Link
                href="/landing/download"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 mt-2 nx-button-primary w-full min-h-[44px]"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                Install NexAI
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
