"use client"

interface AdminHeaderProps {
  title: string
  description: string
}

export default function AdminHeader({ title, description }: AdminHeaderProps) {
  return (
    <div>
      <h2 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
        {title}
      </h2>
      <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
        {description}
      </p>
    </div>
  )
}
