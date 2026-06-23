"use client"

import { useState } from "react"
import type { LandingFeature, DeveloperSocialLinks } from "@/types"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import {
  Settings, Globe, ImageIcon, FileText, MessageSquare, Download, HelpCircle, Star, Save, Plus, Trash2,
} from "lucide-react"

type CMSTab = "hero" | "features" | "philosophy" | "developer" | "download" | "contact" | "faq" | "testimonials"

const cmsTabs: { id: CMSTab; label: string; icon: React.ReactNode }[] = [
  { id: "hero", label: "Hero", icon: <Globe className="w-4 h-4" /> },
  { id: "features", label: "Features", icon: <ImageIcon className="w-4 h-4" /> },
  { id: "philosophy", label: "Philosophy", icon: <FileText className="w-4 h-4" /> },
  { id: "developer", label: "Developer", icon: <FileText className="w-4 h-4" /> },
  { id: "download", label: "Download", icon: <Download className="w-4 h-4" /> },
  { id: "contact", label: "Contact", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "faq", label: "FAQ", icon: <HelpCircle className="w-4 h-4" /> },
  { id: "testimonials", label: "Testimonials", icon: <Star className="w-4 h-4" /> },
]

const inputClass = "w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-zinc-400 mb-1.5 block"
const sectionClass = "bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 mb-6"

export default function CMSPage() {
  const {
    landingContent,
    updateLandingHero,
    updateLandingFeature,
    addLandingFeature,
    deleteLandingFeature,
    updateLandingPhilosophy,
    updateLandingDeveloper,
    updateLandingDownload,
    updateLandingContact,
    updateLandingFAQ,
    addLandingFAQ,
    deleteLandingFAQ,
  } = useApp()

  const [activeTab, setActiveTab] = useState<CMSTab>("hero")
  const [saved, setSaved] = useState(false)

  const showSaved = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const renderTab = () => {
    switch (activeTab) {
      case "hero":
        return (
          <div className={sectionClass}>
            <h3 className="font-bold text-lg mb-4">Hero Section</h3>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Headline</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={landingContent.hero.headline}
                  onChange={(e) => updateLandingHero({ ...landingContent.hero, headline: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Subheadline</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={landingContent.hero.subheadline}
                  onChange={(e) => updateLandingHero({ ...landingContent.hero, subheadline: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>CTA Primary</label>
                  <input
                    className={inputClass}
                    value={landingContent.hero.ctaPrimary}
                    onChange={(e) => updateLandingHero({ ...landingContent.hero, ctaPrimary: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>CTA Secondary</label>
                  <input
                    className={inputClass}
                    value={landingContent.hero.ctaSecondary}
                    onChange={(e) => updateLandingHero({ ...landingContent.hero, ctaSecondary: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case "features":
        return (
          <div>
            {landingContent.features.map((f) => (
              <div key={f.id} className={sectionClass}>
                <div className="flex items-start justify-between mb-4">
                  <h4 className="font-bold">{f.title}</h4>
                  <button
                    onClick={() => deleteLandingFeature(f.id)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Title</label>
                    <input
                      className={inputClass}
                      value={f.title}
                      onChange={(e) => updateLandingFeature(f.id, { title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={f.description}
                      onChange={(e) => updateLandingFeature(f.id, { description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      className={inputClass}
                      value={f.category}
                      onChange={(e) => updateLandingFeature(f.id, { category: e.target.value as LandingFeature["category"] })}
                    >
                      <option value="Productivity">Productivity</option>
                      <option value="Finance">Finance</option>
                      <option value="Collaboration">Collaboration</option>
                      <option value="Privacy">Privacy</option>
                      <option value="AI Assistance">AI Assistance</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Image URL</label>
                    <input
                      className={inputClass}
                      value={f.imageUrl}
                      onChange={(e) => updateLandingFeature(f.id, { imageUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Benefits (one per line)</label>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={f.benefits.join("\n")}
                      onChange={(e) => updateLandingFeature(f.id, { benefits: e.target.value.split("\n").filter(Boolean) })}
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={() =>
                addLandingFeature({
                  id: `f-${Date.now()}`,
                  category: "Productivity",
                  title: "Feature Baru",
                  description: "Deskripsi fitur",
                  imageUrl: "/screenshots/default.png",
                  benefits: ["Benefit 1", "Benefit 2"],
                })
              }
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800/50 border border-dashed border-zinc-700/50 rounded-xl text-sm text-zinc-400 hover:text-white hover:border-violet-500/30 transition-colors w-full justify-center"
            >
              <Plus className="w-4 h-4" />
              Tambah Feature
            </button>
          </div>
        )

      case "philosophy":
        return (
          <div>
            {landingContent.philosophies.map((p) => (
              <div key={p.id} className={sectionClass}>
                <h4 className="font-bold mb-4">{p.title}</h4>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Title</label>
                    <input
                      className={inputClass}
                      value={p.title}
                      onChange={(e) => updateLandingPhilosophy(p.id, { title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={p.description}
                      onChange={(e) => updateLandingPhilosophy(p.id, { description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Icon (Cpu, Shield, Lock, Brain, Wifi)</label>
                    <input
                      className={inputClass}
                      value={p.icon}
                      onChange={(e) => updateLandingPhilosophy(p.id, { icon: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )

      case "developer":
        return (
          <div className="space-y-6">
            <div className={sectionClass}>
              <h3 className="font-bold text-lg mb-4">Developer Info</h3>
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Name</label>
                  <input
                    className={inputClass}
                    value={landingContent.developer.name}
                    onChange={(e) => updateLandingDeveloper({ ...landingContent.developer, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Bio</label>
                  <input
                    className={inputClass}
                    value={landingContent.developer.bio}
                    onChange={(e) => updateLandingDeveloper({ ...landingContent.developer, bio: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Vision</label>
                  <textarea
                    rows={4}
                    className={inputClass}
                    value={landingContent.developer.vision}
                    onChange={(e) => updateLandingDeveloper({ ...landingContent.developer, vision: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Story</label>
                  <textarea
                    rows={8}
                    className={inputClass}
                    value={landingContent.developer.story}
                    onChange={(e) => updateLandingDeveloper({ ...landingContent.developer, story: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Roadmap</label>
                  <textarea
                    rows={6}
                    className={inputClass}
                    value={landingContent.developer.roadmap}
                    onChange={(e) => updateLandingDeveloper({ ...landingContent.developer, roadmap: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className={sectionClass}>
              <h3 className="font-bold text-lg mb-4">Social Media Links</h3>
              <div className="space-y-4">
                {(["github", "linkedin", "instagram", "twitter", "website", "youtube"] as (keyof DeveloperSocialLinks)[]).map((key) => (
                  <div key={key}>
                    <label className={labelClass}>{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                    <input
                      className={inputClass}
                      value={landingContent.developer.socialLinks[key]}
                      onChange={(e) =>
                        updateLandingDeveloper({
                          ...landingContent.developer,
                          socialLinks: { ...landingContent.developer.socialLinks, [key]: e.target.value },
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case "download":
        return (
          <div className={sectionClass}>
            <h3 className="font-bold text-lg mb-4">Download Guides</h3>
            <div className="space-y-4">
              {(["androidGuide", "iosGuide", "windowsGuide", "macGuide", "linuxGuide"] as const).map((key) => (
                <div key={key}>
                  <label className={labelClass}>{key.replace("Guide", "").replace(/^./, (c) => c.toUpperCase())}</label>
                  <textarea
                    rows={4}
                    className={inputClass}
                    value={landingContent.download[key]}
                    onChange={(e) =>
                      updateLandingDownload({ ...landingContent.download, [key]: e.target.value })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )

      case "contact":
        return (
          <div className={sectionClass}>
            <h3 className="font-bold text-lg mb-4">Contact Info</h3>
            <div className="space-y-4">
              {(["email", "github", "linkedin", "instagram", "whatsapp", "businessEmail"] as const).map((key) => (
                <div key={key}>
                  <label className={labelClass}>{key.replace(/^./, (c) => c.toUpperCase())}</label>
                  <input
                    className={inputClass}
                    value={landingContent.contact[key]}
                    onChange={(e) => updateLandingContact({ ...landingContent.contact, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>
        )

      case "faq":
        return (
          <div>
            {landingContent.faqs.map((q) => (
              <div key={q.id} className={sectionClass}>
                <div className="flex items-start justify-between mb-4">
                  <h4 className="font-bold">{q.question}</h4>
                  <button
                    onClick={() => deleteLandingFAQ(q.id)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Question</label>
                    <input
                      className={inputClass}
                      value={q.question}
                      onChange={(e) => updateLandingFAQ(q.id, { question: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Answer</label>
                    <textarea
                      rows={4}
                      className={inputClass}
                      value={q.answer}
                      onChange={(e) => updateLandingFAQ(q.id, { answer: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={() =>
                addLandingFAQ({
                  id: `q-${Date.now()}`,
                  question: "Pertanyaan Baru",
                  answer: "Jawaban",
                  order: landingContent.faqs.length + 1,
                })
              }
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800/50 border border-dashed border-zinc-700/50 rounded-xl text-sm text-zinc-400 hover:text-white hover:border-violet-500/30 transition-colors w-full justify-center"
            >
              <Plus className="w-4 h-4" />
              Tambah FAQ
            </button>
          </div>
        )

      case "testimonials":
        return (
          <div className={sectionClass}>
            <h3 className="font-bold text-lg mb-4">Testimonial Highlights</h3>
            <p className="text-zinc-400 text-sm">
              Testimonial highlights diambil dari data Testimonial System NEXAI. 
              Untuk mengelola testimonial, gunakan tab <strong>Testimonial Center</strong> di panel Feedback.
            </p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-bold">Landing Page CMS</h2>
        </div>
        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 text-emerald-400 text-sm font-medium"
            >
              <Save className="w-4 h-4" />
              Tersimpan
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-2">
        {cmsTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                : "bg-zinc-800/50 text-zinc-400 hover:text-white border border-zinc-700/50"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
        >
          {renderTab()}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          onClick={showSaved}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-lg shadow-violet-600/20"
        >
          <Save className="w-4 h-4" />
          Simpan Perubahan
        </button>
      </div>
    </div>
  )
}
