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
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Header */}
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-lg font-black text-white">Pengaturan</h1>
          <p className="text-[10px] text-zinc-500">Konfigurasi & Keamanan</p>
        </div>
      </div>

      <div className="px-4">
        <PengaturanView />
      </div>
    </motion.div>
  )
}
