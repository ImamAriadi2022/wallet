"use client"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

export default function AdminSharedContents() {
  const { sharedContents, updateSharedContentStatus } = useApp()

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Public Share Moderation"
        description="Review dan moderasi konten Goal Share / Travel Share yang dipublikasikan pengguna."
      />

      <div className={cn("p-6 overflow-x-auto", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className={cn("border-b pb-3 text-[9px] font-black uppercase tracking-wider", colors.border.DEFAULT, colors.text.muted)}>
              <th className="pb-3">Shared Content</th>
              <th className="pb-3">Type</th>
              <th className="pb-3">Owner</th>
              <th className="pb-3">Published Date</th>
              <th className="pb-3">Total Views</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className={cn("divide-y font-semibold", colors.border.DEFAULT, colors.text.secondary)}>
            {sharedContents.length === 0 ? (
              <tr>
                <td colSpan={7} className={cn("py-10 text-center", colors.text.muted)}>
                  Belum ada public share yang tersimpan di database.
                </td>
              </tr>
            ) : (
              sharedContents.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-800/20 transition-colors">
                  <td className="py-3.5">
                    <span className={cn("font-bold block", colors.text.inverse)}>{s.title}</span>
                    <span className={cn("text-[10px] block", colors.text.muted)}>ID: {s.resourceId || s.id}</span>
                  </td>
                  <td className="py-3.5">
                    <span className={cn("px-1.5 py-0.5 text-[9px] font-bold", radius.badge,
                      s.type === "GOAL" ? "bg-pink-500/10 text-pink-400" : "bg-emerald-500/10 text-emerald-400"
                    )}>
                      {s.type}
                    </span>
                  </td>
                  <td className={cn("py-3.5", colors.text.inverse)}>{s.owner}</td>
                  <td className={cn("py-3.5", "text-zinc-550")}>{s.sharedAt}</td>
                  <td className={cn("py-3.5 font-bold", "text-zinc-550")}>{s.views} views</td>
                  <td className="py-3.5">
                    <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-wide", radius.badge,
                      s.status === "VISIBLE"
                        ? cn("bg-emerald-500/10", colors.success.text)
                        : s.status === "HIDDEN"
                        ? cn("bg-amber-500/10", colors.warning.text)
                        : cn("bg-zinc-805", colors.text.muted)
                    )}>
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right space-x-1">
                    {s.status === "VISIBLE" ? (
                      <button
                        onClick={() => updateSharedContentStatus(s.id, "HIDDEN")}
                        className={cn("px-2 py-1 text-[10px] font-bold transition-all", "bg-amber-500/15 hover:bg-amber-500/25", colors.warning.text, radius.button)}
                      >
                        Hide Content
                      </button>
                    ) : (
                      <button
                        onClick={() => updateSharedContentStatus(s.id, "VISIBLE")}
                        className={cn("px-2 py-1 text-[10px] font-bold transition-all", "bg-emerald-500/15 hover:bg-emerald-500/25", colors.success.text, radius.button)}
                      >
                        Unhide
                      </button>
                    )}
                    <button
                      onClick={() => updateSharedContentStatus(s.id, "ARCHIVED")}
                      className={cn("px-2 py-1 text-[10px] font-bold transition-all", "bg-zinc-800 hover:bg-zinc-700", colors.text.secondary, radius.button)}
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
