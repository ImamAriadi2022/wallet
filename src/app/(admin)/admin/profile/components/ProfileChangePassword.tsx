"use client"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"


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
  saving: string | null
}

export default function ProfileChangePassword({
  showChangePassword, setShowChangePassword,
  currentPassword, setCurrentPassword,
  newPassword, setNewPassword,
  confirmPassword, setConfirmPassword,
  passwordChanged,
  handleChangePassword,
  getPasswordStrength,
  saving,
}: ProfileChangePasswordProps) {
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  return (
    <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
      <div className="flex items-center justify-between">
        <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
        {!showChangePassword && (
          <button
            onClick={() => setShowChangePassword(true)}
            className={cn("text-[9px] font-black", colors.success.text, "hover:text-emerald-300")}
          >
            Change Password
          </button>
        )}
      </div>
      <p className={cn("text-xs font-semibold", colors.text.muted)}>Terakhir diubah: 15 Januari 2025</p>

      {showChangePassword && (
        <div className={cn("space-y-3 pt-2 border-t", colors.border.DEFAULT)}>
          <div>
            <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>Current Password</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={cn("w-full px-3 py-2 pr-10 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>New Password</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={cn("w-full px-3 py-2 pr-10 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {newPassword && (
              <div className="mt-2 space-y-1">
                <div className={cn("h-1.5 overflow-hidden", "bg-zinc-800", radius.full)}>
                  <div
                    className={cn("h-full transition-all", radius.full, getPasswordStrength(newPassword).bg)}
                    style={{ width: getPasswordStrength(newPassword).width }}
                  />
                </div>
                <span className={cn("text-[9px] font-bold", getPasswordStrength(newPassword).color)}>
                  Kekuatan: {getPasswordStrength(newPassword).label}
                  {newPassword.length < 6 && " (Minimal 6 karakter)"}
                </span>
              </div>
            )}
          </div>
          <div>
            <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={cn("w-full px-3 py-2 pr-10 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className={cn("text-[9px] font-bold mt-1", colors.danger.text)}>Password tidak cocok</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleChangePassword}
              disabled={saving === "password"}
              className={cn("px-4 py-2 text-[10px] font-bold transition-all", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button)}
            >
              {saving === "password" ? "Menyimpan..." : passwordChanged ? "Password Diubah ✓" : "Ubah Password"}
            </button>
            <button
              onClick={() => setShowChangePassword(false)}
              className={cn("px-4 py-2 text-[10px] font-bold transition-all", "bg-zinc-800 hover:bg-zinc-700", colors.text.secondary, radius.button)}
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
