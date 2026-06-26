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
    <div className="mb-20">
      <h2 className="text-2xl font-black mb-8 text-zinc-300">{category}</h2>
      <div className="grid md:grid-cols-2 gap-6">
        {features.map((f, i) => (
          <FeatureCard key={f.id} feature={f} index={i} />
        ))}
      </div>
    </div>
  )
}
