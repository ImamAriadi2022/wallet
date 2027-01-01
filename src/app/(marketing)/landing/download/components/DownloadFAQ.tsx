"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ChevronDown, ChevronUp } from "lucide-react"
import type { LandingFAQ } from "@/types"

interface Props {
  faqs: LandingFAQ[]
}

export default function DownloadFAQ({ faqs }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="px-4 sm:px-6 max-w-3xl mx-auto mb-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-2xl font-semibold tracking-tight text-center mb-8 text-[var(--text-primary)]">Pertanyaan Umum</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={faq.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] overflow-hidden shadow-[var(--shadow-card)]">
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors"
              >
                <span className="font-medium text-sm text-[var(--text-primary)]">{faq.question}</span>
                {openIndex === i ? (
                  <ChevronUp className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
                )}
              </button>
              {openIndex === i && (
                <div className="px-5 pb-5 pt-1">
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
