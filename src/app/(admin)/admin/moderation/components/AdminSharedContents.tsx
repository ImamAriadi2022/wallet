"use client"
import { useApp } from "@/context/AppContext"
import AdminHeader from "../../components/AdminHeader"

export default function AdminSharedContents() {
  const { sharedContents, updateSharedContentStatus } = useApp()

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Public Share Moderation"
        description="Review dan moderasi konten Goal Share / Travel Share yang dipublikasikan pengguna."
      />

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500 font-black uppercase text-[9px] tracking-wider pb-3">
              <th className="pb-3">Shared Content</th>
              <th className="pb-3">Type</th>
              <th className="pb-3">Owner</th>
              <th className="pb-3">Published Date</th>
              <th className="pb-3">Total Views</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
            {sharedContents.map((s) => (
              <tr key={s.id} className="hover:bg-zinc-800/20 transition-colors">
                <td className="py-3.5">
                  <span className="text-white font-bold block">{s.title}</span>
                  <span className="text-[10px] text-zinc-500 block">ID: {s.id}</span>
                </td>
                <td className="py-3.5">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    s.type === "GOAL" ? "bg-pink-500/10 text-pink-400" : "bg-emerald-500/10 text-emerald-400"
                  }`}>
                    {s.type}
                  </span>
                </td>
                <td className="py-3.5 text-white">{s.owner}</td>
                <td className="py-3.5 text-zinc-550">{s.sharedAt}</td>
                <td className="py-3.5 text-zinc-550 font-bold">{s.views} views</td>
                <td className="py-3.5">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                    s.status === "VISIBLE"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : s.status === "HIDDEN"
                      ? "bg-amber-500/10 text-amber-400"
                      : "bg-zinc-805 text-zinc-500"
                  }`}>
                    {s.status}
                  </span>
                </td>
                <td className="py-3.5 text-right space-x-1">
                  {s.status === "VISIBLE" ? (
                    <button
                      onClick={() => updateSharedContentStatus(s.id, "HIDDEN")}
                      className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                    >
                      Hide Content
                    </button>
                  ) : (
                    <button
                      onClick={() => updateSharedContentStatus(s.id, "VISIBLE")}
                      className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                    >
                      Unhide
                    </button>
                  )}
                  <button
                    onClick={() => updateSharedContentStatus(s.id, "ARCHIVED")}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-2 py-1 rounded-xl text-[10px] font-bold transition-all"
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
