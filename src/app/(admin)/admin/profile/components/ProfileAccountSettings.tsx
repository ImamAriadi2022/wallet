"use client"

import { motion, AnimatePresence } from "framer-motion"
import { User, Save } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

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
  handleSaveUsername: () => void
  handleVerifyEmail: () => void
  saving: string | null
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
  handleSaveUsername,
  handleVerifyEmail,
  saving,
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
          <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
            <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
              <User className={cn("w-4 h-4", colors.primary.text)} />
              Account Settings
            </h3>

            <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
              <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Display Name</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={cn("flex-1 px-3 py-2 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
                />
                <button
                  onClick={handleSaveDisplayName}
                  disabled={saving === "displayName"}
                  className={cn("px-3 py-2 text-[10px] font-bold transition-all flex items-center gap-1", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button)}
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving === "displayName" ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>

            <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
              <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Username</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={cn("flex-1 px-3 py-2 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
                />
                <button
                  onClick={handleSaveUsername}
                  disabled={saving === "username"}
                  className={cn("px-3 py-2 text-[10px] font-bold transition-all flex items-center gap-1", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button)}
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving === "username" ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>

            <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
              <div className="flex items-center justify-between">
                <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Email</label>
                {!showChangeEmail && (
                  <button
                    onClick={() => setShowChangeEmail(true)}
                    className={cn("text-[9px] font-black", colors.success.text, "hover:text-emerald-300")}
                  >
                    Change Email
                  </button>
                )}
              </div>
              <p className={cn("text-xs font-bold", colors.text.inverse)}>{currentEmail}</p>

              {showChangeEmail && (
                <div className={cn("space-y-3 pt-2 border-t", colors.border.DEFAULT)}>
                  <div>
                    <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>Current Email</label>
                    <input
                      type="email"
                      value={currentEmail}
                      onChange={(e) => setCurrentEmail(e.target.value)}
                      className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
                    />
                  </div>
                  <div>
                    <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>New Email</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
                    />
                  </div>
                  <div>
                    <label className={cn("text-[9px] font-semibold block mb-1", colors.text.muted)}>Confirm Email</label>
                    <input
                      type="email"
                      value={confirmEmail}
                      onChange={(e) => setConfirmEmail(e.target.value)}
                      className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleVerifyEmail}
                      disabled={saving === "email"}
                      className={cn("px-4 py-2 text-[10px] font-bold transition-all", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button)}
                    >
                      {saving === "email" ? "Menyimpan..." : emailVerified ? "Email Terverifikasi ✓" : "Verifikasi Email"}
                    </button>
                    <button
                      onClick={() => setShowChangeEmail(false)}
                      className={cn("px-4 py-2 text-[10px] font-bold transition-all", "bg-zinc-800 hover:bg-zinc-700", colors.text.secondary, radius.button)}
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
