"use client"

import FeatureCard from "./FeatureCard"
import type { LandingFeature } from "@/types"

interface Props {
  category: string
  features: LandingFeature[]
}

export default function FeatureCategorySection({ category, features }: Props) {
  if (features.length === 0) return null

  return (
    <div className="mb-16">
      <h2 className="text-xl font-semibold tracking-tight mb-6 text-[var(--text-primary)]">{category}</h2>
      <div className="grid md:grid-cols-2 gap-5">
        {features.map((f, i) => (
          <FeatureCard key={f.id} feature={f} index={i} />
        ))}
      </div>
    </div>
  )
}
