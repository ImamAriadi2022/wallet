"use client"

interface ProfileInfoCardProps {
  currentUser: { name: string; username: string; avatar: string; plan: string }
  showSettings: boolean
  setShowSettings: (v: boolean) => void
}

export default function ProfileInfoCard({ currentUser, showSettings, setShowSettings }: ProfileInfoCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-extrabold text-lg text-white shadow-md shrink-0">
          {currentUser.avatar}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-black text-white">{currentUser.name}</h3>
          <p className="text-xs text-zinc-400 mt-0.5">@{currentUser.username}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
              {currentUser.plan}
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-wider">
              Administrator
            </span>
          </div>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all outline-none ${
            showSettings
              ? "bg-zinc-800 text-zinc-300"
              : "bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20"
          }`}
        >
          {showSettings ? "Tutup Pengaturan" : "Account Settings"}
        </button>
      </div>
    </div>
  )
}
