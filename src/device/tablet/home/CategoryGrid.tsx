"use client"

import { useCategory } from "@/context/CategoryContext"
import TabletCategoryCard from "./CategoryCard"

interface CategoryGridProps {
  onSelectCategory: (categoryId: string) => void
}

export default function TabletCategoryGrid({ onSelectCategory }: CategoryGridProps) {
  const { categories, lastCategory } = useCategory()

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 px-6 pb-6">
      {categories.map((cat, idx) => (
        <TabletCategoryCard
          key={cat.id}
          category={cat}
          index={idx}
          itemCount={getItemCount(cat.id)}
          badge={cat.id === lastCategory ? "Continue" : undefined}
          onSelect={() => onSelectCategory(cat.id)}
        />
      ))}
    </div>
  )
}

function getItemCount(categoryId: string): string | undefined {
  switch (categoryId) {
    case "finance":
      return "12 Accounts · 4 Reminder"
    case "productivity":
      return "8 Active Tasks · 3 Goals"
    case "travel":
      return "2 Upcoming Trips"
    case "wishlist":
      return "15 Saved Items"
    case "agenda":
      return "Today's Schedule"
    default:
      return undefined
  }
}
