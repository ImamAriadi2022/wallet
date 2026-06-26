"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import LandingNavbar from "../components/LandingNavbar"
import FeatureCategorySection from "./components/FeatureCategorySection"

const categoryLabels = ["Productivity", "Finance", "Collaboration", "Privacy", "AI Assistance"]

export default function FeaturesView() {
  const { landingContent } = useApp()
  const { features } = landingContent

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
              Semua Fitur NEXAI
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Dari produktivitas hingga kecerdasan buatan, semua dalam satu platform
            </p>
          </motion.div>

          {categoryLabels.map((cat) => (
            <FeatureCategorySection
              key={cat}
              category={cat}
              features={features.filter((f) => f.category === cat)}
            />
          ))}
        </section>
      </main>
    </div>
  )
}
