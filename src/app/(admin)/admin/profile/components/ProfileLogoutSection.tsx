"use client"

import { motion, AnimatePresence } from "framer-motion"
import { LogOut } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface ProfileLogoutSectionProps {
  showLogoutModal: boolean
  setShowLogoutModal: (v: boolean) => void
  handleLogout: () => void
}

export default function ProfileLogoutSection({ showLogoutModal, setShowLogoutModal, handleLogout }: ProfileLogoutSectionProps) {
  return (
    <>
      <div className={cn("p-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <button
          onClick={() => setShowLogoutModal(true)}
          className={cn("w-full py-4 text-xs font-bold transition-all flex items-center justify-center gap-2", "bg-red-500/10 hover:bg-red-500/20 border border-red-500/20", colors.danger.text, radius.dialog)}
        >
          <LogOut className="w-4 h-4" />
          Logout dari Akun Admin
        </button>
      </div>

      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn("w-full max-w-sm p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.modal)}
            >
              <div className="text-center space-y-3">
                <div className={cn("w-12 h-12 mx-auto flex items-center justify-center", "bg-red-500/10", colors.danger.text, radius.dialog)}>
                  <LogOut className="w-6 h-6" />
                </div>
                <h3 className={cn("text-sm font-black", colors.text.inverse)}>Konfirmasi Logout</h3>
                <p className={cn("text-xs leading-relaxed", colors.text.secondary)}>
                  Apakah Anda yakin ingin keluar? Anda akan diarahkan ke halaman login.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className={cn("flex-1 py-3 text-xs font-bold transition-all", "bg-zinc-800 hover:bg-zinc-700", colors.text.secondary, radius.button)}
                >
                  Batal
                </button>
                <button
                  onClick={handleLogout}
                  className={cn("flex-1 py-3 text-xs font-bold transition-all", colors.danger.bg, colors.danger.hover, colors.text.inverse, radius.button)}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
