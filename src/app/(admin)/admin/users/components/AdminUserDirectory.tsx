"use client"
import React from "react"
import { Search, Edit } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import type { AdminUser } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

interface AdminUserDirectoryProps {
  adminUsers: AdminUser[]
  filteredUsers: AdminUser[]
  searchQuery: string
  setSearchQuery: (v: string) => void
}

export default function AdminUserDirectory({ adminUsers, filteredUsers, searchQuery, setSearchQuery }: AdminUserDirectoryProps) {
  const { updateAdminUser } = useApp()
  const [editingUser, setEditingUser] = React.useState<AdminUser | null>(null)
  const [editPlan, setEditPlan] = React.useState<AdminUser["plan"]>("FREE")
  const [editStatus, setEditStatus] = React.useState<AdminUser["status"]>("ACTIVE")
  const [editExpiredAt, setEditExpiredAt] = React.useState("")

  const handleSaveUserEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    const dailyQuota = editPlan === "FREE" ? 3 : editPlan === "PRO" ? 50 : editPlan === "LIFETIME" ? 100 : 999999
    const storageLimit = editPlan === "FREE" ? "50 MB" : editPlan === "PRO" ? "2 GB" : editPlan === "LIFETIME" ? "20 GB" : "100 GB"
    updateAdminUser(editingUser.id, {
      plan: editPlan,
      status: editStatus,
      expiredAt: editExpiredAt,
      dailyAiQuota: dailyQuota,
      storageLimit: storageLimit,
    })
    setEditingUser(null)
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <AdminHeader
            title="Subscription Directory"
            description="Manajemen keanggotaan, penyesuaian paket subscription, dan monitoring status user."
          />

          <div className="relative w-full sm:w-64">
            <Search className={cn("absolute left-3 top-2.5 w-4 h-4", colors.text.muted)} />
            <input
              type="text"
              placeholder="Cari nama, email, username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn("w-full pl-9 pr-4 py-2 text-xs font-semibold outline-none transition-colors", colors.background.card, colors.border.DEFAULT, colors.border.focus, radius.input, colors.text.inverse)}
            />
          </div>
        </div>

        <div className={cn("p-6 overflow-x-auto", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={cn("border-b pb-3 text-[9px] font-black uppercase tracking-wider", colors.border.DEFAULT, colors.text.muted)}>
                <th className="pb-3">User</th>
                <th className="pb-3">Subscription</th>
                <th className="pb-3">AI Quota</th>
                <th className="pb-3">Penyimpanan</th>
                <th className="pb-3">Mulai / Berakhir</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y font-semibold", colors.border.DEFAULT, colors.text.secondary)}>
              {filteredUsers.map((u) => {
                const planColor = u.plan === "FREE" ? colors.text.muted : u.plan === "PRO" ? "text-blue-400" : u.plan === "LIFETIME" ? colors.primary.text : colors.success.text
                return (
                  <tr key={u.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3.5">
                      <span className={cn("font-bold block", colors.text.inverse)}>{u.name}</span>
                      <span className={cn("text-[10px] block", "text-zinc-550")}>@{u.username} • {u.email}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={cn("text-[10px] font-black uppercase tracking-wider", planColor)}>
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={cn("font-bold", colors.text.inverse)}>{u.dailyAiQuota === 9999 ? "Unlimited" : `${u.dailyAiQuota} req/day`}</span>
                    </td>
                    <td className={cn("py-3.5", colors.text.secondary)}>{u.storageLimit}</td>
                    <td className={cn("py-3.5 text-[10px]", colors.text.secondary)}>
                      <span>{u.startedAt}</span>
                      <span className={cn("block", "text-zinc-550")}>{u.expiredAt}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-wide", radius.badge,
                        u.status === "ACTIVE" || u.status === "LIFETIME"
                          ? cn("bg-emerald-500/10 border border-emerald-500/20", colors.success.text)
                          : u.status === "SUSPENDED"
                          ? cn("bg-red-500/10 border border-red-500/20", colors.danger.text)
                          : cn("bg-zinc-500/10 border", "border-zinc-800", colors.text.muted)
                      )}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => {
                          setEditingUser(u)
                          setEditPlan(u.plan)
                          setEditStatus(u.status)
                          setEditExpiredAt(u.expiredAt)
                        }}
                        className={cn("px-3 py-1.5 text-[10px] font-black transition-all outline-none inline-flex items-center gap-1", "bg-zinc-800 hover:bg-zinc-700", "text-zinc-300 hover:text-white", radius.button)}
                      >
                        <Edit className="w-3 h-3" />
                        Manage
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn("w-full max-w-md p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.modal)}
            >
              <div className={cn("flex items-center justify-between border-b pb-4", colors.border.DEFAULT)}>
                <div>
                  <h3 className={cn("text-sm font-black uppercase tracking-wider", colors.text.inverse)}>Manage User Subscription</h3>
                  <p className={cn("text-[10px] font-semibold mt-0.5", colors.text.muted)}>User: {editingUser.name} (@{editingUser.username})</p>
                </div>
                <button
                  onClick={() => setEditingUser(null)}
                  className={cn("outline-none font-bold text-xs", colors.text.muted, "hover:text-white transition-colors")}
                >
                  Tutup
                </button>
              </div>

              <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider", "text-zinc-450")}>Subscription Plan</label>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value as AdminUser["plan"])}
                    className={cn("w-full px-3 py-2.5 font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                  >
                    <option value="FREE">FREE tier (3 requests/day, 50MB storage)</option>
                    <option value="PRO">PRO plan (50 requests/day, 2GB storage)</option>
                    <option value="LIFETIME">LIFETIME plan (100 requests/day, 20GB storage)</option>
                    <option value="ENTERPRISE">ENTERPRISE plan (Unlimited, 100GB storage)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider", "text-zinc-450")}>Subscription Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AdminUser["status"])}
                    className={cn("w-full px-3 py-2.5 font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="EXPIRED">EXPIRED</option>
                    <option value="TRIAL">TRIAL</option>
                    <option value="LIFETIME">LIFETIME</option>
                    <option value="SUSPENDED">SUSPENDED (Access Denied)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider", "text-zinc-450")}>Expiration Date</label>
                  <input
                    type="date"
                    value={editExpiredAt}
                    onChange={(e) => setEditExpiredAt(e.target.value)}
                    className={cn("w-full px-3 py-2.5 font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                  />
                </div>

                <div className="pt-4 flex gap-2">
                  <button
                    type="submit"
                    className={cn("flex-1 py-3 text-xs font-bold transition-all animate-pulse", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button, shadows.md)}
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className={cn("flex-1 py-3 text-xs font-bold transition-all", "bg-zinc-850 hover:bg-zinc-800", colors.text.secondary, radius.button)}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
