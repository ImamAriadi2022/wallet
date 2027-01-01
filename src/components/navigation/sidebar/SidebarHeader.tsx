"use client"

import Image from "next/image"
import { cn } from "@/design-system/shared/utilities/cn"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface Props {
  isAdmin: boolean
}

export default function SidebarHeader({ isAdmin }: Props) {
  return (
    <div className="mb-5 px-2 select-none">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-[8px] border border-[var(--border)] bg-[var(--surface-secondary)] flex items-center justify-center overflow-hidden shrink-0">
          <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <h1 className="font-semibold text-[15px] tracking-tight text-[var(--text-primary)] leading-tight truncate">
            {isAdmin ? "NexAI Admin" : "NexAI"}
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-tertiary)] leading-tight mt-0.5 truncate">
            {isAdmin ? "System Console" : "Personal Workspace"}
          </p>
        </div>
      </div>
    </div>
  )
}
