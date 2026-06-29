"use client"

import React from "react"
import { motion } from "framer-motion"
import { Sparkles, Plane, Layers, ArrowRight } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

const slides = [
  {
    title: "Selamat Datang di NEXAI OS v2.2",
    desc: "Sistem Operasi Pribadi Cerdas yang dirancang untuk mengorganisasi produktivitas, tugas, proyek, dan pencapaian Anda dalam satu pengalaman visual yang menakjubkan.",
    icon: <Sparkles className="w-12 h-12 text-violet-500" />,
    color: "from-violet-600 to-indigo-650"
  },
  {
    title: "Rencana Anggaran & Fase Perjalanan",
    desc: "Kelola rencana travel dari awal menabung (Saving), target tercapai (Ready), trip berjalan (Active), hingga selesai (Completed).",
    icon: <Plane className="w-12 h-12 text-emerald-500" />,
    color: "from-emerald-600 to-teal-650"
  },
  {
    title: "Kapabilitas AI yang Terintegrasi Asli",
    desc: "Kecerdasan NEXAI kini tersemat langsung sebagai asisten pada tugas, roadmap goals, budget wishlist, dan milestones proyek Anda.",
    icon: <Layers className="w-12 h-12 text-pink-500" />,
    color: "from-pink-600 to-rose-650"
  }
]

interface Props {
  slide: number
  onNext: () => void
}

export default function OnboardingCarousel({ slide, onNext }: Props) {
  return (
    <motion.div
      key="onboarding"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
      className="text-center space-y-6"
    >
      <div className="flex justify-center">
        <div className={cn("w-24 h-24 bg-zinc-900/80 border border-zinc-850 flex items-center justify-center", radius["3xl"], shadows.xl)}>
          {slides[slide].icon}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-black uppercase text-violet-400 tracking-wider">FITUR UTAMA</span>
        <h2 className={cn("text-xl font-black leading-tight", colors.text.inverse)}>
          {slides[slide].title}
        </h2>
        <p className={cn("text-xs font-semibold leading-relaxed px-4", colors.text.muted)}>
          {slides[slide].desc}
        </p>
      </div>

      <div className="flex gap-2 justify-center">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={cn(
              "h-1.5 transition-all duration-200",
              radius.full,
              idx === slide ? "w-6 bg-violet-500" : "w-1.5 bg-zinc-800"
            )}
          />
        ))}
      </div>

      <button
        onClick={onNext}
        className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2", radius.xl, colors.text.inverse)}
      >
        <span>{slide === 2 ? "Setup Akun Sekarang" : "Lanjutkan"}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </motion.div>
  )
}
