"use client"

interface AdminHeaderProps {
  title: string
  description: string
}

export default function AdminHeader({ title, description }: AdminHeaderProps) {
  return (
    <div>
      <h2 className="text-xl font-black text-white uppercase tracking-wider">{title}</h2>
      <p className="text-xs text-zinc-400 mt-1">{description}</p>
    </div>
  )
}
