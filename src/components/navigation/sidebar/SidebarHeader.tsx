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
    <div className="mb-6 select-none">
      <div className="flex items-center gap-2 mb-2">
        <div className={cn("w-8 h-8 bg-zinc-900 flex items-center justify-center overflow-hidden", radius.lg, shadows.md)}>
          <Image src="/assets/logonexai.webp" alt="Nexai" width={32} height={32} className="w-full h-full object-cover" />
        </div>
        <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-50 to-zinc-400">
          {isAdmin ? "Admin Console" : "NEXAI OS"}
        </h1>
      </div>
      <p className="text-[9px] uppercase font-bold tracking-wider text-zinc-450 dark:text-zinc-500">
        {isAdmin ? "NEXAI System Control" : "AI-Powered Personal OS"}
      </p>
    </div>
  )
}
