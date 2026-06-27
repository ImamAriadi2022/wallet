"use client"
import { Download } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

export default function AdminLearningDataset() {
  const { aiFeedbackLogs } = useApp()

  const handleExportDataset = () => {
    if (aiFeedbackLogs.length === 0) {
      alert("Tidak ada dataset yang tersedia untuk diekspor.")
      return
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(aiFeedbackLogs, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `nexai_learning_dataset_${Date.now()}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  return (
    <div className={cn("p-6 space-y-4", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <div className="flex justify-between items-center">
        <h3 className={cn("text-xs font-black uppercase tracking-wider", colors.text.inverse)}>Dataset Umpan Balik AI (AI Learning Logs)</h3>
        <button
          onClick={handleExportDataset}
          className={cn("flex items-center gap-1.5 px-3.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 outline-none", "bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20", colors.success.text, radius.button)}
        >
          <Download className="w-3.5 h-3.5" />
          Export Dataset (JSON)
        </button>
      </div>

      <div className="space-y-4">
        {aiFeedbackLogs.length === 0 ? (
          <div className={cn("text-center py-6 text-[10px] font-bold", colors.text.muted)}>
            Belum ada data feedback dataset tersimpan.
          </div>
        ) : (
          aiFeedbackLogs.map((fb) => (
            <div key={fb.id} className={cn("p-4 text-[10px] font-semibold space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
              <div className={cn("flex justify-between items-center border-b pb-2", colors.border.DEFAULT)}>
                <span className={cn("px-2 py-0.5 uppercase font-black tracking-wider text-[8px]", "bg-violet-500/10", colors.primary.text, radius.badge)}>
                  {fb.promptType}
                </span>
                <span className={cn(colors.text.muted)}>{fb.timestamp}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className={cn("font-black uppercase tracking-wider text-[8px]", colors.danger.text)}>Original Output:</span>
                  <pre className={cn("p-2 max-h-24 overflow-y-auto text-[9px] font-mono whitespace-pre-wrap", colors.background.card, colors.border.DEFAULT, radius.input, "text-zinc-405")}>
                    {typeof fb.originalOutput === "string" ? fb.originalOutput : JSON.stringify(fb.originalOutput, null, 2)}
                  </pre>
                </div>
                <div className="space-y-1">
                  <span className={cn("font-black uppercase tracking-wider text-[8px]", colors.success.text)}>Revised Output:</span>
                  <pre className={cn("p-2 max-h-24 overflow-y-auto text-[9px] font-mono whitespace-pre-wrap", "bg-emerald-500/5 border border-emerald-500/20", radius.input, colors.success.text)}>
                    {typeof fb.revisedOutput === "string" ? fb.revisedOutput : JSON.stringify(fb.revisedOutput, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
