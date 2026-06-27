"use client"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"

interface AdminHeaderProps {
  title: string
  description: string
}

export default function AdminHeader({ title, description }: AdminHeaderProps) {
  return (
    <div>
      <h2 className={cn("text-xl font-black uppercase tracking-wider", colors.text.inverse)}>{title}</h2>
      <p className={cn("text-xs mt-1", colors.text.muted)}>{description}</p>
    </div>
  )
}
