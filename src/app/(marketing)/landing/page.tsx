"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import Link from "next/link"
import LandingNavbar from "./components/LandingNavbar"
import { ArrowRight, Download, CheckCircle2, Star, Shield, Brain, Wifi, Lock, ChevronRight } from "lucide-react"

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Shield className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
  Shield: <Shield className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
  Lock: <Lock className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
  Brain: <Brain className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
  Wifi: <Wifi className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />,
}

export default function LandingHome() {
  const { landingContent } = useApp()
  const { hero, features, philosophies, testimonialHighlights } = landingContent

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-colors duration-150">
      <LandingNavbar />

      <main className="pt-16">
        {/* Hero */}
        <section className="px-4 py-24 sm:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <h1 className="text-[36px] sm:text-[48px] lg:text-[56px] font-bold tracking-tight leading-[1.1] text-[var(--text-primary)] mb-5">
                {hero.headline}
              </h1>
              <p className="text-[16px] sm:text-[18px] text-[var(--text-secondary)] max-w-2xl mx-auto mb-9 leading-relaxed">
                {hero.subheadline}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/landing/download"
                  className="nx-button-primary px-6 py-3 min-h-[44px] text-[14px] w-full sm:w-auto"
                >
                  <Download className="w-4 h-4" strokeWidth={1.75} />
                  {hero.ctaPrimary}
                </Link>
                <Link
                  href="/landing/features"
                  className="nx-button-secondary px-6 py-3 min-h-[44px] text-[14px] w-full sm:w-auto"
                >
                  {hero.ctaSecondary}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Core Benefits */}
        <section className="px-4 py-20 max-w-6xl mx-auto border-t border-[var(--border)]">
          <div className="text-center mb-12">
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[var(--text-primary)] mb-3">
              Mengapa NexAI?
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] max-w-xl mx-auto">
              Satu workspace tenang untuk keuangan dan aktivitas harian Anda.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.slice(0, 6).map((f) => (
              <div
                key={f.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--surface-secondary)]"
              >
                <div className="w-9 h-9 rounded-[10px] bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-[18px] h-[18px] text-[var(--accent)]" strokeWidth={1.75} />
                </div>
                <h3 className="font-semibold text-[16px] text-[var(--text-primary)] mb-1.5">{f.title}</h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonial Highlight */}
        {testimonialHighlights.length > 0 && (
          <section className="px-4 py-20 bg-[var(--surface-secondary)]/60 border-t border-[var(--border)]">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[var(--text-primary)] mb-3">
                  Kata Pengguna
                </h2>
                <p className="text-[15px] text-[var(--text-secondary)]">Apa kata mereka tentang NexAI</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {testimonialHighlights.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex gap-1 mb-3">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} className="w-3.5 h-3.5 fill-[var(--warning)] text-[var(--warning)]" />
                      ))}
                    </div>
                    <p className="text-[14px] text-[var(--text-primary)] leading-relaxed mb-4">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div>
                      <p className="font-medium text-[13px] text-[var(--text-primary)]">{t.name}</p>
                      <p className="text-[12px] text-[var(--text-tertiary)]">{t.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Trust Section */}
        <section className="px-4 py-20 max-w-6xl mx-auto border-t border-[var(--border)]">
          <div className="text-center mb-12">
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[var(--text-primary)] mb-3">
              Privasi &amp; Kepercayaan
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] max-w-xl mx-auto">
              Filosofi yang menjadikan NexAI berbeda
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {philosophies.map((p) => (
              <div
                key={p.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 text-center shadow-[var(--shadow-card)]"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[var(--accent-subtle)] flex items-center justify-center mx-auto mb-3.5">
                  {iconMap[p.icon] || <Shield className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />}
                </div>
                <h3 className="font-semibold text-[15px] text-[var(--text-primary)] mb-1.5">{p.title}</h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/landing/philosophy"
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium text-[14px]"
            >
              Pelajari filosofi lengkap NexAI
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-24 max-w-2xl mx-auto text-center border-t border-[var(--border)]">
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[var(--text-primary)] mb-3">
            Mulai Perjalanan Anda
          </h2>
          <p className="text-[15px] text-[var(--text-secondary)] mb-8 leading-relaxed">
            Kelola hidup, keuangan, dan aktivitas harian dengan NexAI. Ringkas, aman, dan private.
          </p>
          <Link
            href="/landing/download"
            className="nx-button-primary px-7 py-3 min-h-[44px] text-[14px]"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
            Install NexAI Sekarang
          </Link>
        </section>
      </main>
    </div>
  )
}
