"use client"
import { Download } from "lucide-react"
import { useApp } from "@/context/AppContext"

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
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Dataset Umpan Balik AI (AI Learning Logs)</h3>
        <button
          onClick={handleExportDataset}
          className="flex items-center gap-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 outline-none"
        >
          <Download className="w-3.5 h-3.5" />
          Export Dataset (JSON)
        </button>
      </div>

      <div className="space-y-4">
        {aiFeedbackLogs.length === 0 ? (
          <div className="text-center py-6 text-zinc-500 text-[10px] font-bold">
            Belum ada data feedback dataset tersimpan.
          </div>
        ) : (
          aiFeedbackLogs.map((fb) => (
            <div key={fb.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-[10px] font-semibold space-y-3">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <span className="bg-violet-500/10 text-violet-400 px-2 py-0.5 rounded uppercase font-black tracking-wider text-[8px]">
                  {fb.promptType}
                </span>
                <span className="text-zinc-500">{fb.timestamp}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-red-400 font-black uppercase tracking-wider text-[8px]">Original Output:</span>
                  <pre className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl max-h-24 overflow-y-auto text-[9px] font-mono text-zinc-405 whitespace-pre-wrap">
                    {typeof fb.originalOutput === "string" ? fb.originalOutput : JSON.stringify(fb.originalOutput, null, 2)}
                  </pre>
                </div>
                <div className="space-y-1">
                  <span className="text-emerald-400 font-black uppercase tracking-wider text-[8px]">Revised Output:</span>
                  <pre className="p-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl max-h-24 overflow-y-auto text-[9px] font-mono text-emerald-400 whitespace-pre-wrap">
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
