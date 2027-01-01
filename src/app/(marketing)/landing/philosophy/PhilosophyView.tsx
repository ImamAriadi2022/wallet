"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import LandingNavbar from "../components/LandingNavbar"
import PhilosophyCard from "./components/PhilosophyCard"

export default function PhilosophyView() {
  const { landingContent } = useApp()
  const { philosophies } = landingContent

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-colors duration-150">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="text-center mb-14"
          >
            <h1 className="text-[32px] sm:text-[40px] font-bold tracking-tight text-[var(--text-primary)] mb-3">
              Filosofi NexAI
            </h1>
            <p className="text-[16px] text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed">
              Prinsip-prinsip yang menjadi fondasi setiap baris kode.
            </p>
          </motion.div>

          <div className="space-y-4">
            {philosophies.map((p, i) => (
              <PhilosophyCard key={p.id} philosophy={p} index={i} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
