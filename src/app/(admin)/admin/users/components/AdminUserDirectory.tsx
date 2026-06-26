"use client"
import React from "react"
import { Search, Edit } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import type { AdminUser } from "@/types"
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
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Cari nama, email, username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold outline-none transition-colors text-white"
            />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 font-black uppercase text-[9px] tracking-wider pb-3">
                <th className="pb-3">User</th>
                <th className="pb-3">Subscription</th>
                <th className="pb-3">AI Quota</th>
                <th className="pb-3">Penyimpanan</th>
                <th className="pb-3">Mulai / Berakhir</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
              {filteredUsers.map((u) => {
                const planColor = u.plan === "FREE" ? "text-zinc-500" : u.plan === "PRO" ? "text-blue-400" : u.plan === "LIFETIME" ? "text-violet-400" : "text-emerald-400"
                return (
                  <tr key={u.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3.5">
                      <span className="text-white font-bold block">{u.name}</span>
                      <span className="text-[10px] text-zinc-550 block">@{u.username} • {u.email}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={`text-[10px] font-black uppercase tracking-wider ${planColor}`}>
                        {u.plan}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className="text-white font-bold">{u.dailyAiQuota === 9999 ? "Unlimited" : `${u.dailyAiQuota} req/day`}</span>
                    </td>
                    <td className="py-3.5 text-zinc-400">{u.storageLimit}</td>
                    <td className="py-3.5 text-zinc-400 text-[10px]">
                      <span>{u.startedAt}</span>
                      <span className="block text-zinc-550">{u.expiredAt}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                        u.status === "ACTIVE" || u.status === "LIFETIME"
                          ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                          : u.status === "SUSPENDED"
                          ? "bg-red-500/10 border border-red-500/20 text-red-400"
                          : "bg-zinc-500/10 border border-zinc-800 text-zinc-500"
                      }`}>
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
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl text-[10px] font-black transition-all outline-none inline-flex items-center gap-1"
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
              className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Manage User Subscription</h3>
                  <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">User: {editingUser.name} (@{editingUser.username})</p>
                </div>
                <button
                  onClick={() => setEditingUser(null)}
                  className="text-zinc-500 hover:text-white transition-colors outline-none font-bold text-xs"
                >
                  Tutup
                </button>
              </div>

              <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Subscription Plan</label>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value as AdminUser["plan"])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  >
                    <option value="FREE">FREE tier (3 requests/day, 50MB storage)</option>
                    <option value="PRO">PRO plan (50 requests/day, 2GB storage)</option>
                    <option value="LIFETIME">LIFETIME plan (100 requests/day, 20GB storage)</option>
                    <option value="ENTERPRISE">ENTERPRISE plan (Unlimited, 100GB storage)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Subscription Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AdminUser["status"])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="EXPIRED">EXPIRED</option>
                    <option value="TRIAL">TRIAL</option>
                    <option value="LIFETIME">LIFETIME</option>
                    <option value="SUSPENDED">SUSPENDED (Access Denied)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase text-zinc-450 tracking-wider">Expiration Date</label>
                  <input
                    type="date"
                    value={editExpiredAt}
                    onChange={(e) => setEditExpiredAt(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 font-bold text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="pt-4 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md animate-pulse"
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="flex-1 bg-zinc-850 hover:bg-zinc-800 text-zinc-400 rounded-xl py-3 text-xs font-bold transition-all"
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
