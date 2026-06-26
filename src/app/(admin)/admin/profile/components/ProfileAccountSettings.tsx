"use client"

import { motion, AnimatePresence } from "framer-motion"
import { User, Save } from "lucide-react"

interface ProfileAccountSettingsProps {
  showSettings: boolean
  displayName: string
  setDisplayName: (v: string) => void
  username: string
  setUsername: (v: string) => void
  showChangeEmail: boolean
  setShowChangeEmail: (v: boolean) => void
  currentEmail: string
  setCurrentEmail: (v: string) => void
  newEmail: string
  setNewEmail: (v: string) => void
  confirmEmail: string
  setConfirmEmail: (v: string) => void
  emailVerified: boolean
  handleSaveDisplayName: () => void
  handleVerifyEmail: () => void
  children?: React.ReactNode
}

export default function ProfileAccountSettings({
  showSettings,
  displayName, setDisplayName,
  username, setUsername,
  showChangeEmail, setShowChangeEmail,
  currentEmail, setCurrentEmail,
  newEmail, setNewEmail,
  confirmEmail, setConfirmEmail,
  emailVerified,
  handleSaveDisplayName,
  handleVerifyEmail,
  children,
}: ProfileAccountSettingsProps) {
  return (
    <AnimatePresence>
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-violet-400" />
              Account Settings
            </h3>

            {/* Change Name */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Display Name</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                />
                <button
                  onClick={handleSaveDisplayName}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan
                </button>
              </div>
            </div>

            {/* Change Username */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Username</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                />
                <button
                  onClick={() => alert("Username berhasil diperbarui! (Mock)")}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan
                </button>
              </div>
            </div>

            {/* Change Email */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Email</label>
                {!showChangeEmail && (
                  <button
                    onClick={() => setShowChangeEmail(true)}
                    className="text-[9px] font-black text-emerald-400 hover:text-emerald-300"
                  >
                    Change Email
                  </button>
                )}
              </div>
              <p className="text-xs font-bold text-white">{currentEmail}</p>

              {showChangeEmail && (
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <div>
                    <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Current Email</label>
                    <input
                      type="email"
                      value={currentEmail}
                      onChange={(e) => setCurrentEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-zinc-500 font-semibold block mb-1">New Email</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Confirm Email</label>
                    <input
                      type="email"
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleVerifyEmail}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                    >
                      {emailVerified ? "Email Terverifikasi ✓" : "Verifikasi Email"}
                    </button>
                    <button
                      onClick={() => setShowChangeEmail(false)}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>

            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
