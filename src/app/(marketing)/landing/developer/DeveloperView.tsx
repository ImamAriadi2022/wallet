"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Quote, Code2 } from "lucide-react"
import LandingNavbar from "../components/LandingNavbar"
import SocialLinks from "./components/SocialLinks"

export default function DeveloperView() {
  const { landingContent } = useApp()
  const { developer } = landingContent

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 sm:px-6 py-20 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 text-[var(--text-primary)]">
              Tentang Developer
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg">Siapa di balik NEXAI</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 mb-6 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-28 h-28 rounded-[16px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0 mx-auto md:mx-0">
                <Code2 className="w-10 h-10 text-[var(--accent)]" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-semibold tracking-tight mb-2 text-[var(--text-primary)]">{developer.name}</h2>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">{developer.bio}</p>
                <SocialLinks links={developer.socialLinks} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-5"
          >
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 shadow-[var(--shadow-card)]">
              <h3 className="font-semibold text-base mb-3 flex items-center gap-2 text-[var(--text-primary)]">
                <Quote className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                Visi
              </h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{developer.vision}</p>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 shadow-[var(--shadow-card)]">
              <h3 className="font-semibold text-base mb-3 text-[var(--text-primary)]">Cerita di Balik NEXAI</h3>
              {developer.story.split("\n\n").map((paragraph, i) => (
                <p key={i} className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4 last:mb-0">{paragraph}</p>
              ))}
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 shadow-[var(--shadow-card)]">
              <h3 className="font-semibold text-base mb-3 text-[var(--text-primary)]">Roadmap Masa Depan</h3>
              {developer.roadmap.split("\n\n").map((paragraph, i) => (
                <p key={i} className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4 last:mb-0">{paragraph}</p>
              ))}
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
