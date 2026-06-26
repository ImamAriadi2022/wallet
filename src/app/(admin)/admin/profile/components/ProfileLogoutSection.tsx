"use client"

import { motion, AnimatePresence } from "framer-motion"
import { LogOut } from "lucide-react"

interface ProfileLogoutSectionProps {
  showLogoutModal: boolean
  setShowLogoutModal: (v: boolean) => void
  handleLogout: () => void
}

export default function ProfileLogoutSection({ showLogoutModal, setShowLogoutModal, handleLogout }: ProfileLogoutSectionProps) {
  return (
    <>
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
        <button
          onClick={() => setShowLogoutModal(true)}
          className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-2xl py-4 text-xs font-bold transition-all flex items-center justify-center gap-2"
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
              className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
                  <LogOut className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-black text-white">Konfirmasi Logout</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Apakah Anda yakin ingin keluar? Anda akan diarahkan ke halaman login.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl py-3 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white rounded-xl py-3 text-xs font-bold transition-all"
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
