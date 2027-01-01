"use client"

import { motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import PengaturanView from "@/app/(user)/pengaturan/PengaturanView"

export default function MobileSettingsWorkspace() {
  const { setActiveCategory } = useCategory()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--text-primary)] pb-10"
    >
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 py-3.5 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)] flex items-center gap-3">
        <button
          onClick={() => setActiveCategory("home")}
          className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">Pengaturan</h1>
          <p className="text-[12px] text-[var(--text-secondary)] leading-tight mt-0.5 truncate">Akun, tampilan, keamanan &amp; privasi</p>
        </div>
      </div>

      <div className="px-4 pt-5">
        <PengaturanView hideHeader />
      </div>
    </motion.div>
  )
}
