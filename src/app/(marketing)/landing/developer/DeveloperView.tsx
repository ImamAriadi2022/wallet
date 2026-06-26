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
              Tentang Developer
            </h1>
            <p className="text-zinc-400 text-lg">Siapa di balik NEXAI</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shrink-0 mx-auto md:mx-0">
                <Code2 className="w-12 h-12 text-white/80" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-black mb-2">{developer.name}</h2>
                <p className="text-zinc-400 text-sm mb-6">{developer.bio}</p>
                <SocialLinks links={developer.socialLinks} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Quote className="w-5 h-5 text-violet-400" />
                Visi
              </h3>
              <p className="text-zinc-400 leading-relaxed">{developer.vision}</p>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8">
              <h3 className="font-bold text-lg mb-4">Cerita di Balik NEXAI</h3>
              {developer.story.split("\n\n").map((paragraph, i) => (
                <p key={i} className="text-zinc-400 leading-relaxed mb-4 last:mb-0">{paragraph}</p>
              ))}
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8">
              <h3 className="font-bold text-lg mb-4">Roadmap Masa Depan</h3>
              {developer.roadmap.split("\n\n").map((paragraph, i) => (
                <p key={i} className="text-zinc-400 leading-relaxed mb-4 last:mb-0">{paragraph}</p>
              ))}
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
