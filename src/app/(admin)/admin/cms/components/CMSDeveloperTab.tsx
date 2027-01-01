"use client"

import type { DeveloperSocialLinks } from "@/types"
import { useApp } from "@/context/AppContext"

const inputClass = "w-full bg-[var(--surface-secondary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-[var(--text-secondary)] mb-1.5 block"
const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSDeveloperTab() {
  const { landingContent, updateLandingDeveloper } = useApp()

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
}
