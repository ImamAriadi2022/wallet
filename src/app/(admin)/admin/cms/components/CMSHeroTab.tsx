"use client"

import { useApp } from "@/context/AppContext"

const inputClass = "w-full bg-[var(--surface-secondary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-[var(--text-secondary)] mb-1.5 block"
const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSHeroTab() {
  const { landingContent, updateLandingHero } = useApp()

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
}
