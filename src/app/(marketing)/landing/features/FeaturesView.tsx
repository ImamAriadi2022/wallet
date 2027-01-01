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
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 sm:px-6 py-20 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 text-[var(--text-primary)]">
              Semua Fitur NEXAI
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Dari produktivitas hingga pengelolaan keuangan, semua dalam satu platform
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
