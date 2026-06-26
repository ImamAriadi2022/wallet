"use client"

interface ProfileChangePasswordProps {
  showChangePassword: boolean
  setShowChangePassword: (v: boolean) => void
  currentPassword: string
  setCurrentPassword: (v: string) => void
  newPassword: string
  setNewPassword: (v: string) => void
  confirmPassword: string
  setConfirmPassword: (v: string) => void
  passwordChanged: boolean
  handleChangePassword: () => void
  getPasswordStrength: (pw: string) => { label: string; color: string; bg: string; width: string }
}

export default function ProfileChangePassword({
  showChangePassword, setShowChangePassword,
  currentPassword, setCurrentPassword,
  newPassword, setNewPassword,
  confirmPassword, setConfirmPassword,
  passwordChanged,
  handleChangePassword,
  getPasswordStrength,
}: ProfileChangePasswordProps) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Password</label>
        {!showChangePassword && (
          <button
            onClick={() => setShowChangePassword(true)}
            className="text-[9px] font-black text-emerald-400 hover:text-emerald-300"
          >
            Change Password
          </button>
        )}
      </div>
      <p className="text-xs text-zinc-500 font-semibold">Terakhir diubah: 15 Januari 2025</p>

      {showChangePassword && (
        <div className="space-y-3 pt-2 border-t border-zinc-800">
          <div>
            <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
            />
          </div>
          <div>
            <label className="text-[9px] text-zinc-500 font-semibold block mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
            />
            {newPassword && (
              <div className="mt-2 space-y-1">
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getPasswordStrength(newPassword).bg.replace('bg-', 'bg-')}`}
                    style={{ width: getPasswordStrength(newPassword).width, backgroundColor: getPasswordStrength(newPassword).color === 'text-red-400' ? '#f87171' : getPasswordStrength(newPassword).color === 'text-amber-400' ? '#fbbf24' : '#34d399' }}
                  />
                </div>
                <span className={`text-[9px] font-bold ${getPasswordStrength(newPassword).color}`}>
                  Kekuatan: {getPasswordStrength(newPassword).label}
                  {newPassword.length < 6 && " (Minimal 6 karakter)"}
                </span>
              </div>
            )}
          </div>
          <div>
            <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
            />
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-[9px] text-red-400 font-bold mt-1">Password tidak cocok</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleChangePassword}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
            >
              {passwordChanged ? "Password Diubah ✓" : "Ubah Password"}
            </button>
            <button
              onClick={() => setShowChangePassword(false)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
