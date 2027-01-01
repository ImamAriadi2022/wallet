"use client"

import { useApp } from "@/context/AppContext"

const inputClass = "w-full bg-[var(--surface-secondary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-[var(--text-secondary)] mb-1.5 block"
const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSDownloadTab() {
  const { landingContent, updateLandingDownload } = useApp()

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
}
