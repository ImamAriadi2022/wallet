"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { 
  Star, Send, MessageSquareQuote, Shield, Check, Eye, Edit3,
  Camera, Link, Code, Globe, AtSign 
} from "lucide-react"
import type { Testimonial, TestimonialCategory, SocialMediaProfile, IdentityPreferences } from "@/types"

const categories: TestimonialCategory[] = [
  "Finance", "Goals", "Travel", "Tasks", "Projects", "Wishlist", "Teams", "General Experience",
]

const socialPlatforms = [
  { value: "Instagram", icon: Camera, placeholder: "@username" },
  { value: "LinkedIn", icon: Link, placeholder: "username" },
  { value: "GitHub", icon: Code, placeholder: "username" },
  { value: "X", icon: AtSign, placeholder: "@username" },
  { value: "TikTok", icon: Globe, placeholder: "@username" },
  { value: "Website", icon: Globe, placeholder: "https://..." },
  { value: "Portfolio", icon: Globe, placeholder: "https://..." },
]

export default function TestimoniPage() {
  const { currentUser, testimonials, addTestimonial, resubmitTestimonial, moduleFlags } = useApp()

  const existing = testimonials.find(t => t.userId === currentUser.username && t.status !== "ARCHIVED")

  const [step, setStep] = useState<"form" | "preview" | "done">(existing ? "done" : "form")
  const [editMode, setEditMode] = useState(false)
  const [title, setTitle] = useState(existing?.title || "")
  const [content, setContent] = useState(existing?.content || "")
  const [rating, setRating] = useState(existing?.rating || 5)
  const [category, setCategory] = useState<TestimonialCategory>(existing?.category || "General Experience")
  const [showFullName, setShowFullName] = useState(existing?.identityPreferences.showFullName ?? true)
  const [showUsernameOnly, setShowUsernameOnly] = useState(existing?.identityPreferences.showUsernameOnly ?? false)
  const [hideSocialMedia, setHideSocialMedia] = useState(existing?.identityPreferences.hideSocialMedia ?? false)
  const [showProfilePhoto, setShowProfilePhoto] = useState(existing?.identityPreferences.showProfilePhoto ?? true)
  const [allowPublicDisplay, setAllowPublicDisplay] = useState(existing?.identityPreferences.allowPublicDisplay ?? true)
  const [socialProfiles, setSocialProfiles] = useState<SocialMediaProfile[]>(existing?.socialMedia || [])
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null)
  const [socialUsername, setSocialUsername] = useState("")

  if (moduleFlags.testimonials === "DISABLED") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <MessageSquareQuote className="w-12 h-12 text-zinc-500 mx-auto" />
          <h2 className="text-lg font-bold text-white">Testimonial Tidak Aktif</h2>
          <p className="text-sm text-zinc-400">Fitur testimonial saat ini dinonaktifkan oleh administrator.</p>
        </div>
      </div>
    )
  }

  if (step === "done") {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
          {editMode ? (
            <>
              <Check className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-white">Testimoni Diperbarui!</h2>
              <p className="text-sm text-zinc-400">Testimoni Anda telah diperbarui dan akan direview kembali oleh admin.</p>
            </>
          ) : (
            <>
              <Check className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-white">
                {existing ? "Testimoni Anda" : "Testimoni Terkirim!"}
              </h2>
              <p className="text-sm text-zinc-400">
                {existing
                  ? `Status: ${existing.status === "PUBLISHED" ? "Telah dipublikasikan" : existing.status === "REJECTED" ? "Ditolak" : "Menunggu review admin"}.`
                  : "Terima kasih! Testimoni Anda akan direview oleh admin sebelum dipublikasikan."}
              </p>
            </>
          )}
          {existing?.status === "PUBLISHED" && (
            <div className="p-4 bg-zinc-800/50 rounded-2xl text-left space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">{existing.displayName}</span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`w-3 h-3 ${s <= existing.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />
                  ))}
                </div>
              </div>
              <h4 className="text-sm font-bold text-white">{existing.title}</h4>
              <p className="text-xs text-zinc-400">{existing.content}</p>
            </div>
          )}
          {existing && !editMode && (
            <button onClick={() => {
              setEditMode(true)
              setStep("form")
            }} className="flex items-center gap-2 justify-center mx-auto text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors">
              <Edit3 className="w-3.5 h-3.5" />
              Edit Testimoni
            </button>
          )}
        </div>
      </div>
    )
  }

  const preview: Testimonial = {
    id: "preview",
    userId: currentUser.username,
    displayName: showFullName ? currentUser.name : currentUser.username,
    username: currentUser.username,
    avatar: currentUser.avatar,
    title,
    content,
    rating,
    category,
    socialMedia: hideSocialMedia ? [] : socialProfiles,
    identityPreferences: { showFullName, showUsernameOnly, hideSocialMedia, showProfilePhoto, allowPublicDisplay },
    status: "SUBMITTED",
    isFeatured: false,
    isSuccessStory: false,
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const handleSubmit = () => {
    if (existing && editMode) {
      resubmitTestimonial(existing.id, {
        title,
        content,
        rating,
        category,
        socialMedia: hideSocialMedia ? [] : socialProfiles,
        identityPreferences: { showFullName, showUsernameOnly, hideSocialMedia, showProfilePhoto, allowPublicDisplay },
      })
    } else {
      addTestimonial({ ...preview, id: `test-${Date.now()}` })
    }
    setStep("done")
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <MessageSquareQuote className="w-7 h-7 text-sky-500" />
          Berikan Testimoni
        </h2>
        <p className="text-sm text-zinc-400">Bagikan pengalaman Anda menggunakan NEXAI OS.</p>
      </div>

      {step === "form" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Testimonial</h3>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-zinc-500">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setRating(s)} className={`p-2 rounded-xl transition-all ${rating >= s ? "text-yellow-400 bg-yellow-400/10" : "text-zinc-600 hover:text-yellow-400"}`}>
                    <Star className={`w-8 h-8 ${rating >= s ? "fill-yellow-400" : ""}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-zinc-500">Kategori</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(c => (
                  <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all border ${category === c ? "bg-sky-600 text-white border-sky-600" : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-sky-500"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-zinc-500">Judul Testimoni</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-white outline-none" placeholder="Contoh: NEXAI Mengubah Cara Saya Mengelola Keuangan" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-zinc-500">Isi Testimoni</label>
              <textarea value={content} onChange={e => setContent(e.target.value)} rows={5} className="w-full bg-zinc-950 border border-zinc-800 focus:border-sky-500 rounded-xl px-4 py-3 text-sm text-white outline-none resize-none" placeholder="Ceritakan pengalaman Anda menggunakan NEXAI..." />
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-400" />
              Privacy Settings
            </h3>
            {[
              { label: "Tampilkan Nama Lengkap", key: "showFullName", val: showFullName, set: setShowFullName },
              { label: "Tampilkan Username Saja", key: "showUsernameOnly", val: showUsernameOnly, set: setShowUsernameOnly },
              { label: "Sembunyikan Media Sosial", key: "hideSocialMedia", val: hideSocialMedia, set: setHideSocialMedia },
              { label: "Tampilkan Foto Profil", key: "showProfilePhoto", val: showProfilePhoto, set: setShowProfilePhoto },
              { label: "Izinkan Testimoni Ditampilkan Publik", key: "allowPublicDisplay", val: allowPublicDisplay, set: setAllowPublicDisplay },
            ].map(item => (
              <div key={item.key} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <span className="text-xs font-bold text-white">{item.label}</span>
                <button onClick={() => item.set(!item.val)} className={`w-10 h-6 rounded-full transition-colors ${item.val ? "bg-sky-500" : "bg-zinc-700"}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${item.val ? "translate-x-5" : "translate-x-1"}`} />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Social Media (Optional)</h3>
            {!hideSocialMedia && (
              <div className="space-y-3">
                {socialProfiles.map(sp => (
                  <div key={sp.platform} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      {React.createElement(socialPlatforms.find(p => p.value === sp.platform)?.icon || Globe, { className: "w-4 h-4 text-zinc-400" })}
                      <span className="text-xs font-bold text-white">{sp.platform}: {sp.username}</span>
                    </div>
                    <button onClick={() => setSocialProfiles(prev => prev.filter(p => p.platform !== sp.platform))} className="text-red-400 text-xs">Hapus</button>
                  </div>
                ))}
                {editingPlatform ? (
                  <div className="flex gap-2 items-center">
                    <input type="text" value={socialUsername} onChange={e => setSocialUsername(e.target.value)} placeholder={socialPlatforms.find(p => p.value === editingPlatform)?.placeholder} className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-sky-500" />
                    <button onClick={() => { if (socialUsername.trim()) { setSocialProfiles(prev => [...prev.filter(p => p.platform !== editingPlatform), { platform: editingPlatform as SocialMediaProfile["platform"], username: socialUsername.trim(), url: socialUsername.trim().startsWith("http") ? socialUsername.trim() : `https://${editingPlatform.toLowerCase()}.com/${socialUsername.trim()}` }]); setEditingPlatform(null); setSocialUsername("") } }} className="bg-sky-600 text-white px-3 py-2 rounded-xl text-xs font-bold">Add</button>
                    <button onClick={() => setEditingPlatform(null)} className="text-zinc-400 text-xs">Cancel</button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {socialPlatforms.filter(p => !socialProfiles.find(sp => sp.platform === p.value)).map(p => (
                      <button key={p.value} onClick={() => { setEditingPlatform(p.value); setSocialUsername("") }} className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-[10px] font-bold text-zinc-400 transition-all">
                        {React.createElement(p.icon, { className: "w-3 h-3" })}
                        {p.value}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button onClick={() => setStep("preview")} disabled={!title || !content} className="w-full bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2">
            <Eye className="w-4 h-4" />
            Preview Testimoni
          </button>
        </motion.div>
      )}

      {step === "preview" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Preview</h3>
            {(() => {
              const t = preview
              return (
                <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    {t.identityPreferences.showProfilePhoto && (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-600 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">{t.avatar}</div>
                    )}
                    <div>
                      <span className="text-sm font-bold text-white">
                        {t.identityPreferences.showFullName ? t.displayName : t.identityPreferences.showUsernameOnly ? `@${t.username}` : t.displayName}
                      </span>
                      <div className="flex gap-0.5 mt-0.5">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`w-3 h-3 ${s <= t.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-white">{t.title}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">{t.content}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 uppercase font-bold">{t.category}</span>
                    {t.socialMedia && t.socialMedia.length > 0 && t.socialMedia.map(sm => (
                      <span key={sm.platform} className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-500">{sm.platform}</span>
                    ))}
                  </div>
                </div>
              )
            })()}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep("form")} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-3 rounded-2xl text-sm font-bold transition-all">Edit</button>
            <button onClick={handleSubmit} className="flex-1 bg-sky-600 hover:bg-sky-500 text-white py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2">
              <Send className="w-4 h-4" />
              Kirim Testimoni
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
