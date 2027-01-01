"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useRouter } from "next/navigation"
import { Users, Plus, ArrowRight, Lock, Unlock } from "lucide-react"

export default function TeamsView() {
  const { teams, addTeam, featureFlags, setFeatureFlag } = useApp()
  const router = useRouter()

  // Form states
  const [showAddModal, setShowAddModal] = useState(false)
  const [teamName, setTeamName] = useState("")
  const [teamDescription, setTeamDescription] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) return

    const newTeam = {
      id: `team-${Date.now()}`,
      name: teamName,
      description: teamDescription,
      inviteCode: "",
      ownerId: "mock-owner",
      members: [
        { id: `m-owner-${Date.now()}`, userId: "mock-owner", name: "Imam Ariadi", avatar: "IA", role: "Owner" as const }
      ],
      projects: [],
      tasks: [],
      files: []
    }

    addTeam(newTeam)
    setTeamName("")
    setTeamDescription("")
    setShowAddModal(false)
  }

  // RENDER: Feature Flag Locked State
  if (!featureFlags.ENABLE_TEAMS) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-full bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 text-violet-400 flex items-center justify-center mb-5 animate-bounce">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Workspace Kolaboratif (Teams) Terkunci</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-450 mt-2 max-w-sm leading-relaxed font-semibold">
          Fitur ini dinonaktifkan secara default oleh sistem Feature Flags monetisasi. Anda dapat mengaktifkannya di sini atau di menu Pengaturan.
        </p>
        <button
          onClick={() => setFeatureFlag("ENABLE_TEAMS", true)}
          className="mt-6 nx-btn-primary nx-btn-primary-glow text-white rounded-xl px-5 py-3 text-xs font-bold transition-all flex items-center gap-2"
        >
          <Unlock className="w-4 h-4" />
          <span>Aktifkan Fitur Teams</span>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-violet-500" />
            Kolaborasi Tim (Teams)
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Lihat daftar tim aktif, berkolaborasi dalam proyek bersama, dan delegasikan tugas secara langsung.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="nx-btn-primary-solid text-white rounded-xl px-4 py-2.5 text-xs font-bold transition-colors flex items-center gap-1.5 self-start sm:self-center "
        >
          <Plus className="w-4 h-4" />
          <span>Buat Tim Baru</span>
        </button>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map((team) => (
          <div
            key={team.id}
            onClick={() => router.push(`/teams/${team.id}`)}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm hover:shadow-md dark:hover:border-zinc-700 transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden h-[210px]"
          >
            {/* Background design */}
            <div className="absolute right-0 top-0 w-24 h-24 rounded-full bg-violet-600/5 blur-2xl group-hover:scale-125 transition-transform" />

            <div>
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 flex items-center justify-center font-black">
                  {team.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                  {team.members.length} Anggota
                </span>
              </div>

              <h3 className="text-sm font-black text-zinc-900 dark:text-white mt-4 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {team.name}
              </h3>
              <p className="text-[11px] text-zinc-450 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed font-semibold">
                {team.description || "Tidak ada deskripsi tim."}
              </p>
            </div>

            {/* Footer with member avatars */}
            <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-850 pt-4 mt-4">
              <div className="flex -space-x-2.5 overflow-hidden">
                {team.members.slice(0, 4).map((member) => (
                  <div
                    key={member.id}
                    className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[10px] font-bold text-zinc-750 dark:text-zinc-200 shadow-sm overflow-hidden"
                    title={`${member.name} (${member.role})`}
                  >
                    {member.avatar && (member.avatar.startsWith("/") || member.avatar.startsWith("http")) ? (
                      <img src={member.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      member.avatar
                    )}
                  </div>
                ))}
                {team.members.length > 4 && (
                  <div className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-855 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[9px] font-bold text-zinc-500 shadow-sm">
                    +{team.members.length - 4}
                  </div>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        ))}
      </div>

      {/* Creation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Tim Kolaborasi</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-xs font-bold text-zinc-400 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Tim</label>
                <input
                  type="text"
                  placeholder="Contoh: Divisi Keuangan, Project X"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi Tim</label>
                <textarea
                  placeholder="Penjelasan singkat mengenai tujuan dan fokus kerja tim..."
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!teamName.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Buat Tim Sekarang
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
