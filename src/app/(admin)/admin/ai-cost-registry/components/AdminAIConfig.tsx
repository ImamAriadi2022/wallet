"use client"
import { Cpu } from "lucide-react"

export default function AdminAIConfig() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
        <Cpu className="w-4 h-4 text-violet-400" />
        AI Cost Center & Metrics
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <span className="text-[9px] uppercase font-black text-zinc-500">Accumulated Monthly Requests</span>
          <h4 className="text-lg font-black text-white mt-1">14,204 reqs</h4>
          <p className="text-[9px] text-zinc-500 mt-0.5">Mock API token usage tracking</p>
        </div>
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <span className="text-[9px] uppercase font-black text-zinc-500">Estimated Cost Center</span>
          <h4 className="text-lg font-black text-emerald-400 mt-1">$42.82</h4>
          <p className="text-[9px] text-zinc-500 mt-0.5">Calculated at model pricing rate</p>
        </div>
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <span className="text-[9px] uppercase font-black text-zinc-500">Most Used Engine</span>
          <h4 className="text-lg font-black text-white mt-1">Task Breakdown</h4>
          <p className="text-[9px] text-zinc-500 mt-0.5">Accounted for 42% of usage</p>
        </div>
        <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
          <span className="text-[9px] uppercase font-black text-zinc-500">Provider Distribution</span>
          <div className="flex gap-2 items-center mt-2.5">
            <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-blue-400">Gemini: 65%</span>
            <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-amber-400">Claude: 25%</span>
            <span className="text-[9px] font-black bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">OpenAI: 10%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
