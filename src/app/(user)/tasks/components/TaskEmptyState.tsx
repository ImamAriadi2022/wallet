"use client"

interface TaskEmptyStateProps {
  message?: string
  type?: "kanban" | "list"
}

export default function TaskEmptyState({ message, type }: TaskEmptyStateProps) {
  if (type === "kanban") {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
        <p className="text-[10px] font-bold">{message || "Kolom Kosong"}</p>
      </div>
    )
  }

  return (
    <tr>
      <td colSpan={6} className="text-center py-10 text-zinc-400 font-bold">
        {message || "Tidak ada tugas yang sesuai."}
      </td>
    </tr>
  )
}
