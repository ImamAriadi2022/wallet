"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import Link from "next/link"
import LandingNavbar from "@/components/landing/LandingNavbar"
import { ArrowRight, Download, CheckCircle2, Star, Shield, Brain, Wifi, Lock, ChevronRight } from "lucide-react"

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Shield className="w-6 h-6" />,
  Shield: <Shield className="w-6 h-6" />,
  Lock: <Lock className="w-6 h-6" />,
  Brain: <Brain className="w-6 h-6" />,
  Wifi: <Wifi className="w-6 h-6" />,
}

export default function LandingHome() {
  const { landingContent } = useApp()
  const { hero, features, philosophies, testimonialHighlights } = landingContent

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />

      <main className="pt-16">
        {/* Hero */}
        <section className="relative overflow-hidden px-4 py-24 sm:py-32">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[150px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-6 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
                {hero.headline}
              </h1>
              <p className="text-lg sm:text-xl text-zinc-400 font-medium max-w-3xl mx-auto mb-10 leading-relaxed">
                {hero.subheadline}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/landing/download"
                  className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-8 py-4 rounded-2xl text-sm font-bold shadow-lg shadow-violet-600/25 transition-all hover:scale-105"
                >
                  <Download className="w-5 h-5" />
                  {hero.ctaPrimary}
                </Link>
                <Link
                  href="/landing/features"
                  className="flex items-center gap-2 text-zinc-300 hover:text-white px-8 py-4 rounded-2xl text-sm font-bold border border-zinc-800 hover:border-zinc-700 transition-all"
                >
                  {hero.ctaSecondary}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Core Benefits */}
        <section className="px-4 py-20 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Mengapa NEXAI?</h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Platform all-in-one yang menghormati privasi Anda
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.slice(0, 6).map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 hover:border-violet-500/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:bg-violet-600/20 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-violet-400" />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Testimonial Highlight */}
        {testimonialHighlights.length > 0 && (
          <section className="px-4 py-20 bg-zinc-900/30">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-16"
              >
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Kata Pengguna</h2>
                <p className="text-zinc-400 text-lg">Apa kata mereka tentang NEXAI</p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-6">
                {testimonialHighlights.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6"
                  >
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-zinc-300 text-sm leading-relaxed mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                    <div>
                      <p className="font-bold text-sm">{t.name}</p>
                      <p className="text-zinc-500 text-xs">{t.role}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Trust Section */}
        <section className="px-4 py-20 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Privasi & Kepercayaan</h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Filosofi yang menjadikan NEXAI berbeda
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {philosophies.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 text-center hover:border-violet-500/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
                  {iconMap[p.icon] || <Shield className="w-6 h-6 text-violet-400" />}
                </div>
                <h3 className="font-bold mb-2">{p.title}</h3>
                <p className="text-zinc-400 text-xs leading-relaxed">{p.description}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/landing/philosophy"
              className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-medium text-sm"
            >
              Pelajari filosofi lengkap NEXAI
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-24 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Mulai Perjalanan Anda</h2>
            <p className="text-zinc-400 text-lg mb-8">
              Kelola hidup, keuangan, dan produktivitas dengan NEXAI. Gratis, aman, dan private.
            </p>
            <Link
              href="/landing/download"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-8 py-4 rounded-2xl text-sm font-bold shadow-lg shadow-violet-600/25 transition-all hover:scale-105"
            >
              <Download className="w-5 h-5" />
              Install NEXAI Sekarang
            </Link>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
