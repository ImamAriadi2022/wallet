"use client"

import { useCategory } from "@/context/CategoryContext"
import CategoryCard from "./CategoryCard"

interface CategoryGridProps {
  onSelectCategory: (categoryId: string) => void
}

export default function CategoryGrid({ onSelectCategory }: CategoryGridProps) {
  const { categories, lastCategory } = useCategory()

  return (
    <div className="space-y-3 px-4 pb-4">
      {categories.map((cat, idx) => (
        <CategoryCard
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
