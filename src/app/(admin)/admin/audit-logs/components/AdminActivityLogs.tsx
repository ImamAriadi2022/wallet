"use client"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

export default function AdminActivityLogs() {
  const { adminActivityLogs } = useApp()

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Admin Activity Audit Logs"
        description="Audit log aktivitas administrator (pembaruan flag, setel plan user, update prompt)."
      />

      <div className={cn("p-6 space-y-4", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <div className="flex items-center justify-between mb-2">
          <span className={cn("text-[9px] uppercase font-black tracking-wider", colors.text.muted)}>Timeline Log Audit</span>
          <span className={cn("text-[9px] font-black uppercase px-2 py-0.5", "bg-emerald-500/10", colors.success.text, radius.badge)}>Compliance Ready</span>
        </div>

        {adminActivityLogs.length === 0 ? (
          <div className={cn("rounded-[14px] border border-dashed p-6 text-sm text-center bg-[var(--surface-secondary)]", colors.border.DEFAULT, colors.text.secondary)}>
            Belum ada riwayat audit admin yang tersimpan di database.
          </div>
        ) : (
          <div className={cn("relative border-l ml-3.5 pl-6 space-y-6 py-2", colors.border.DEFAULT)}>
            {adminActivityLogs.map((log) => (
              <div key={log.id} className="relative group text-xs">
                <div className={cn("absolute -left-9.5 top-0.5 w-3 h-3 ring-4 transition-all group-hover:scale-110", radius.full, colors.background.secondary, "border border-emerald-500", "ring-emerald-500/10")} />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("font-semibold", colors.text.inverse)}>{log.action}</span>
                    <span className={cn("text-[10px] font-medium", colors.text.muted)}>{log.timestamp}</span>
                  </div>
                  <p className={cn("font-medium leading-relaxed max-w-2xl p-3.5 mt-1.5 font-mono text-[10px] bg-[var(--surface-secondary)]", colors.text.secondary, colors.border.DEFAULT, radius.dialog)}>
                    {log.details}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
