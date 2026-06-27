import React from "react"

export function UserMobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="block lg:hidden pb-16">
      {children}
    </div>
  )
}
