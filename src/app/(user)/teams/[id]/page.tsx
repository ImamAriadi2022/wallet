"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Users, FolderKanban, ListTodo, FileText, Upload, ArrowLeft, 
  Lock, Unlock, UserPlus, Calendar, Plus
} from "lucide-react"

export default function TeamWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { teams, addTeamMember, projects, tasks, addProject, addTask, featureFlags, setFeatureFlag } = useApp()
  const router = useRouter()
  const resolvedParams = React.use(params)
  const teamId = resolvedParams.id
  
  // Find current team
  const team = teams.find((t) => t.id === teamId)

  // Local state for tabs
  const [activeTab, setActiveTab] = useState<"projects" | "tasks" | "members" | "files">("projects")
  
  // Local state for modals
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [newMemberName, setNewMemberName] = useState("")
  const [newMemberRole, setNewMemberRole] = useState<"Admin" | "Member" | "Viewer">("Member")

  // Local state for project creation
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [newProjectName, setNewProjectName] = useState("")
  const [newProjectDesc, setNewProjectDesc] = useState("")
  const [newProjectColor, setNewProjectColor] = useState("#8b5cf6")

  // Local state for task creation
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskDesc, setNewTaskDesc] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM")
  const [newTaskDueDate, setNewTaskDueDate] = useState("")
  const [newTaskProjectId, setNewTaskProjectId] = useState("")

  // Local state for mock files
  const [files, setFiles] = useState([
    { id: "f-1", name: "Rancangan_Arsitektur_NEXAI.pdf", size: "1.8 MB", uploader: "Imam Ariadi", date: "2026-06-21" },
    { id: "f-2", name: "UI_Wireframe_Mockups.fig", size: "14.2 MB", uploader: "Rian", date: "2026-06-20" },
    { id: "f-3", name: "Skema_Database_v2.png", size: "3.5 MB", uploader: "Imam Ariadi", date: "2026-06-19" },
  ])
  const [uploading, setUploading] = useState(false)

  // RENDER: Feature Flag Locked State
  if (!featureFlags.ENABLE_TEAMS) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-full bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 text-violet-400 flex items-center justify-center mb-5 animate-bounce">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Workspace Kolaboratif Terkunci</h2>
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

  if (!team) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Tim tidak ditemukan!</h2>
        <button
          onClick={() => router.push("/teams")}
          className="mt-4 text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Tim
        </button>
      </div>
    )
  }

  // Handle Add Member
  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemberName.trim()) return

    const newMember = {
      id: `m-${Date.now()}`,
      name: newMemberName,
      avatar: newMemberName.slice(0, 1).toUpperCase(),
      role: newMemberRole
    }

    addTeamMember(team.id, newMember)
    setNewMemberName("")
    setNewMemberRole("Member")
    setShowMemberModal(false)
  }

  const handleAddProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProjectName.trim()) return

    const newProj = {
      id: `prj-${Date.now()}`,
      name: newProjectName,
      description: newProjectDesc,
      color: newProjectColor,
      status: "PLANNING" as const,
      progress: 0,
      teamId: team.id
    }

    await addProject(newProj)
    setNewProjectName("")
    setNewProjectDesc("")
    setNewProjectColor("#8b5cf6")
    setShowProjectModal(false)
  }

  const handleAddTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    const newTask = {
      id: `tsk-${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      status: "TODO" as const,
      dueDate: newTaskDueDate || new Date().toISOString().split("T")[0],
      projectId: newTaskProjectId || undefined,
      teamId: team.id,
      labels: []
    }

    await addTask(newTask)
    setNewTaskTitle("")
    setNewTaskDesc("")
    setNewTaskPriority("MEDIUM")
    setNewTaskDueDate("")
    setNewTaskProjectId("")
    setShowTaskModal(false)
  }

  // Simulate file upload
  const handleUploadFile = () => {
    setUploading(true)
    setTimeout(() => {
      const mockFileNames = ["Notulensi_Rapat_AI.docx", "Budget_Allocation.xlsx", "Deployment_Script.sh", "Asset_Icon_Pack.zip"]
      const randomName = mockFileNames[Math.floor(Math.random() * mockFileNames.length)]
      const randomSize = (Math.random() * 5 + 0.5).toFixed(1) + " MB"
      
      setFiles((prev) => [
        {
          id: `f-${Date.now()}`,
          name: randomName,
          size: randomSize,
          uploader: "Imam Ariadi",
          date: new Date().toISOString().split("T")[0]
        },
        ...prev
      ])
      setUploading(false)
    }, 1500)
  }

  // Filter tasks belonging to team projects or tasks list
  const teamProjects = projects.filter((p) => p.teamId === team.id)
  const teamTasks = tasks.filter((t) => t.teamId === team.id)

  return (
    <div className="space-y-6 pb-10">
      {/* Back navigation & Header */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => router.push("/teams")}
          className="text-xs font-bold text-zinc-550 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 self-start transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Semua Tim</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 px-2 py-0.5 rounded-full border border-violet-100 dark:border-violet-900/50">
                Workspace Kolaboratif
              </span>
            </div>
            <h1 className="text-2xl font-black text-zinc-900 dark:text-white mt-1.5 flex items-center gap-2.5">
              {team.name}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl font-medium leading-relaxed">
              {team.description || "Workspace terintegrasi untuk pendelegasian tugas, files sharing, dan pelacakan progress project."}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs bar */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6">
        {[
          { id: "projects", label: "Proyek Tim", icon: FolderKanban },
          { id: "tasks", label: "Tugas Bersama", icon: ListTodo },
          { id: "members", label: "Daftar Anggota", icon: Users },
          { id: "files", label: "File Berbagi", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "projects" | "tasks" | "members" | "files")}
              className={`flex items-center gap-2 py-3 text-xs font-bold border-b-2 transition-all relative ${
                active
                  ? "border-violet-600 text-violet-650 dark:text-violet-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {active && (
                <motion.div
                  layoutId="active-team-tab"
                  className="absolute bottom-0 inset-x-0 h-[2px] bg-violet-650 dark:bg-violet-400"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Contents */}
      <div className="mt-4">
        <AnimatePresence mode="wait">
          {activeTab === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white font-black">Proyek Tim ({teamProjects.length})</h3>
                <button
                  onClick={() => setShowProjectModal(true)}
                  className="flex items-center gap-1 nx-btn-primary-solid text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Proyek Baru</span>
                </button>
              </div>

              {teamProjects.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center">
                  <FolderKanban className="w-10 h-10 text-zinc-400 mb-3" />
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Proyek Tim</h4>
                  <p className="text-[11px] text-zinc-450 mt-1 max-w-xs leading-relaxed font-semibold">
                    Silakan gunakan AI Planner untuk membuat roadmap proyek atau hubungkan proyek eksisting ke tim ini.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teamProjects.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: p.color || "#8b5cf6" }}
                          />
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{p.status}</span>
                        </div>
                        <h3 className="text-sm font-black text-zinc-900 dark:text-white mt-3.5 leading-snug">{p.name}</h3>
                        <p className="text-[11px] text-zinc-450 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-3 font-semibold">
                          {p.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-850">
                        <div className="flex justify-between items-center text-xs font-bold text-zinc-650 dark:text-zinc-350 mb-1.5">
                          <span>Progress</span>
                          <span>{p.progress}%</span>
                        </div>
                        <div className="w-full h-1.8 bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-violet-650 transition-all duration-300"
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "tasks" && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white font-black">Tugas Bersama ({teamTasks.length})</h3>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="flex items-center gap-1 nx-btn-primary-solid text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tugas Baru</span>
                </button>
              </div>

              {teamTasks.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center">
                  <ListTodo className="w-10 h-10 text-zinc-400 mb-3" />
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Tugas Bersama</h4>
                  <p className="text-[11px] text-zinc-450 mt-1 max-w-xs leading-relaxed font-semibold">
                    Semua tugas yang terhubung dengan proyek tim akan ditampilkan di sini.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-450 font-black uppercase text-[10px] tracking-wider pb-3">
                        <th className="pb-3">Judul Tugas</th>
                        <th className="pb-3">Prioritas</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Batas Waktu</th>
                        <th className="pb-3">Label</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                      {teamTasks.map((t) => (
                        <tr key={t.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors">
                          <td className="py-3.5 font-bold text-zinc-900 dark:text-white">{t.title}</td>
                          <td className="py-3.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide ${
                              t.priority === "HIGH" 
                                ? "bg-red-500/10 border border-red-500/20 text-red-500" 
                                : t.priority === "MEDIUM" 
                                ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" 
                                : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-500"
                            }`}>
                              {t.priority}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <span className="text-[11px] font-bold text-zinc-650 dark:text-zinc-350">{t.status}</span>
                          </td>
                          <td className="py-3.5 text-zinc-500 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                            <span>{t.dueDate}</span>
                          </td>
                          <td className="py-3.5">
                            <div className="flex flex-wrap gap-1">
                              {t.labels.map((lbl, idx) => (
                                <span key={idx} className="bg-zinc-100 dark:bg-zinc-850 text-zinc-500 dark:text-zinc-400 px-1.5 py-0.5 rounded text-[8px] font-bold">
                                  {lbl.name}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "members" && (
            <motion.div
              key="members"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Daftar Anggota Tim ({team.members.length})</h3>
                <button
                  onClick={() => setShowMemberModal(true)}
                  className="flex items-center gap-1 nx-btn-primary-solid text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Undang Anggota</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {team.members.map((member) => (
                  <div
                    key={member.id}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md overflow-hidden">
                        {member.avatar && (member.avatar.startsWith("/") || member.avatar.startsWith("http")) ? (
                          <img src={member.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          member.avatar
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{member.name}</h4>
                        <span className="text-[10px] text-zinc-450 mt-0.5 block">{member.role}</span>
                      </div>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      member.role === "Owner" 
                        ? "bg-violet-500/10 border border-violet-500/20 text-violet-500" 
                        : member.role === "Admin" 
                        ? "bg-blue-500/10 border border-blue-500/20 text-blue-500" 
                        : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-500"
                    }`}>
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "files" && (
            <motion.div
              key="files"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white font-black">Shared Files Center</h3>
                <button
                  onClick={handleUploadFile}
                  disabled={uploading}
                  className="flex items-center gap-1.5 nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploading ? "Mengunggah..." : "Unggah File Baru"}</span>
                </button>
              </div>

              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-3.5">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 flex items-center justify-center font-bold">
                        {file.name.split(".").pop()?.toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug">{file.name}</h4>
                        <div className="flex items-center gap-3 text-[10px] text-zinc-450 dark:text-zinc-400 mt-0.5 font-medium">
                          <span>Kapasitas: {file.size}</span>
                          <span>Oleh: {file.uploader}</span>
                          <span>{file.date}</span>
                        </div>
                      </div>
                    </div>

                    <button className="text-[10px] font-bold text-red-500 hover:text-red-400 px-2 py-1 rounded bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-colors">
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Member Creation Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Undang Rekan Tim</h3>
              <button
                onClick={() => setShowMemberModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddMemberSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Rekan</label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap rekan..."
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Pilih Role</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as "Admin" | "Member" | "Viewer")}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                >
                  <option value="Admin">Admin (Bisa mengedit proyek & member)</option>
                  <option value="Member">Member (Bisa mengedit tugas & file)</option>
                  <option value="Viewer">Viewer (Lihat-saja)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!newMemberName.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Kirim Undangan (Instan)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Project Creation Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Proyek Baru</h3>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Proyek</label>
                <input
                  type="text"
                  placeholder="Masukkan nama proyek..."
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi</label>
                <textarea
                  placeholder="Masukkan deskripsi singkat..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors h-20 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Warna Aksen</label>
                <div className="flex gap-2.5">
                  {["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewProjectColor(c)}
                      className={`w-6 h-6 rounded-full transition-transform ${newProjectColor === c ? 'scale-125 border-2 border-zinc-900 dark:border-white' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!newProjectName.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Buat Proyek Tim
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Task Creation Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Tugas Baru</h3>
              <button
                onClick={() => setShowTaskModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Judul Tugas</label>
                <input
                  type="text"
                  placeholder="Masukkan judul tugas..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi</label>
                <textarea
                  placeholder="Masukkan rincian tugas..."
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Prioritas</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu</label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Hubungkan Proyek</label>
                <select
                  value={newTaskProjectId}
                  onChange={(e) => setNewTaskProjectId(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                >
                  <option value="">Tidak ada proyek</option>
                  {teamProjects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Buat Tugas Tim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
