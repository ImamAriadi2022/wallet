"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { EmptyState } from "./EmptyState"
import { Inbox } from "lucide-react"

export interface Column<T> {
  key: string
  header: string
  render?: (item: T, index: number) => React.ReactNode
  className?: string
  sortable?: boolean
  width?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string | number
  isLoading?: boolean
  emptyMessage?: string
  emptyIcon?: React.ReactNode
  onRowClick?: (item: T) => void
  className?: string
}

export function DataTable<T>({
  columns, data, keyExtractor, isLoading,
  emptyMessage = "Tidak ada data",
  emptyIcon, onRowClick, className,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className={cn(radius.lg, "border", colors.border.DEFAULT, "overflow-hidden", className)}>
        <div className={cn("p-8 text-center", typography.body.medium, colors.text.muted)}>
          Memuat data...
        </div>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className={cn(radius.lg, "border", colors.border.DEFAULT, className)}>
        <EmptyState
          icon={emptyIcon || <Inbox className="w-8 h-8" />}
          message={emptyMessage}
        />
      </div>
    )
  }

  return (
    <div className={cn(radius.lg, "border", colors.border.DEFAULT, "overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className={cn(typography.overline, colors.text.muted, colors.surface.secondary)}>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn("px-4 py-3", col.sortable && "cursor-pointer hover:text-zinc-300", col.className)}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={cn("divide-y", colors.border.DEFAULT)}>
            {data.map((item, index) => (
              <tr
                key={keyExtractor(item)}
                className={cn(
                  colors.surface.DEFAULT, "transition-colors",
                  onRowClick && `cursor-pointer ${colors.surface.hover}`,
                )}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-3", typography.body.medium, colors.text.primary, col.className)}>
                    {col.render ? col.render(item, index) : (item as any)[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
