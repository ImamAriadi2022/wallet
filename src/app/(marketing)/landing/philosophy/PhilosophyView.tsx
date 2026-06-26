"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import LandingNavbar from "../components/LandingNavbar"
import PhilosophyCard from "./components/PhilosophyCard"

export default function PhilosophyView() {
  const { landingContent } = useApp()
  const { philosophies } = landingContent

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
              Filosofi NEXAI
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Prinsip-prinsip yang menjadi fondasi setiap baris kode
            </p>
          </motion.div>

          <div className="space-y-12">
            {philosophies.map((p, i) => (
              <PhilosophyCard key={p.id} philosophy={p} index={i} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
