"use client"
import { useApp } from "@/context/AppContext"
import AdminHeader from "../../components/AdminHeader"

export default function AdminActivityLogs() {
  const { adminActivityLogs } = useApp()

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Admin Activity Audit Logs"
        description="Audit log aktivitas administrator (pembaruan flag, setel plan user, update prompt)."
      />

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">Timeline Log Audit</span>
          <span className="text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Compliance Ready</span>
        </div>

        <div className="relative border-l border-zinc-800 ml-3.5 pl-6 space-y-6 py-2">
          {adminActivityLogs.map((log) => (
            <div key={log.id} className="relative group text-xs">
              <div className="absolute -left-9.5 top-0.5 w-3 h-3 rounded-full bg-zinc-950 border border-emerald-500 ring-4 ring-emerald-500/10 transition-all group-hover:scale-110" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-white">{log.action}</span>
                  <span className="text-[10px] text-zinc-550 font-bold">{log.timestamp}</span>
                </div>
                <p className="text-zinc-400 font-semibold leading-relaxed max-w-2xl bg-zinc-950/40 p-3.5 border border-zinc-800 rounded-2xl mt-1.5 font-mono text-[10px]">
                  {log.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
