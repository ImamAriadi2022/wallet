import type { CampaignType } from "@/types"

export const campaignColors: Record<CampaignType, string> = {
  FEEDBACK: "from-blue-600 to-indigo-600",
  TESTIMONIAL: "from-amber-600 to-orange-600",
  ROADMAP_VOTING: "from-violet-600 to-purple-600",
  FUTURE: "from-emerald-600 to-teal-600",
}
