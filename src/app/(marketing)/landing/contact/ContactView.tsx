"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import LandingNavbar from "../components/LandingNavbar"
import ContactInfo from "./components/ContactInfo"
import ContactForm from "./components/ContactForm"

export default function ContactView() {
  const { landingContent } = useApp()
  const { contact } = landingContent

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 sm:px-6 py-20 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 text-[var(--text-primary)]">
              Hubungi Kami
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg">
              Punya pertanyaan, saran, atau ingin berkolaborasi?
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <ContactInfo
              email={contact.email}
              github={contact.github}
              linkedin={contact.linkedin}
              instagram={contact.instagram}
              whatsapp={contact.whatsapp}
            />
            <ContactForm />
          </div>
        </section>
      </main>
    </div>
  )
}
