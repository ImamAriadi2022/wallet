"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import {
  Gift, Plus, X, ShoppingBag, ExternalLink, Store, Tag, 
  TrendingDown, Trash2, CheckCircle, Sparkles, Send
} from "lucide-react"
import type { WishlistItem } from "@/types"
import { formatCurrency } from "@/lib/formatter"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

export default function WishlistView() {
  const { 
    wishlist, addWishlist, toggleWishlistPurchased, deleteWishlist, 
    addActivityLog, logAIFeedback,
    verifyAIQuota, incrementAIUsage
  } = useApp()

  console.log('[WISHLIST] Page mounted', { wishlistCount: wishlist?.length })

  const [showAddModal, setShowAddModal] = useState(false)
  const [filterCategory, setFilterCategory] = useState("Semua")
  const [filterPurchased, setFilterPurchased] = useState<"ALL" | "PENDING" | "PURCHASED">("ALL")

  // AI Saving Plan Modal States
  const [showAIModal, setShowAIModal] = useState<WishlistItem | null>(null)
  const [aiWeeklySaving, setAiWeeklySaving] = useState("")
  const [aiDurationWeeks, setAiDurationWeeks] = useState("")
  const [aiNotes, setAiNotes] = useState("")
  const [aiRevisionReason, setAiRevisionReason] = useState("")
  interface WishlistAIPlan {
    weeklySaving: string;
    durationWeeks: string;
    notes: string;
  }
  const [aiOriginalPlan, setAiOriginalPlan] = useState<WishlistAIPlan | null>(null)

  // Form State
  const [newTitle, setNewTitle] = useState("")
  const [newStoreType, setNewStoreType] = useState("Gadget")
  const [newTargetPrice, setNewTargetPrice] = useState("")
  const [newCurPrice, setNewCurPrice] = useState("")
  const [newMarketplaceName, setNewMarketplaceName] = useState("")
  const [newMarketplaceUrl, setNewMarketplaceUrl] = useState("")
  
  // Offline store details form states
  const [newOfflineName, setNewOfflineName] = useState("")
  const [newOfflineLocation, setNewOfflineLocation] = useState("")
  const [newOfflineContact, setNewOfflineContact] = useState("")
  const [newOfflineNotes, setNewOfflineNotes] = useState("")

  const [newNotes, setNewNotes] = useState("")

  // Unique categories for filter dropdown
  console.log('[WISHLIST] Processing categories', { total: wishlist.length })
  const categories = ["Semua", ...Array.from(new Set(wishlist.map((w) => {
    if (!w || !w.storeType) {
      console.log('[WISHLIST] Wishlist item missing category', { id: w?.id, title: w?.title })
      return 'Lainnya'
    }
    return w.storeType
  })))]

  // Filter logic
  console.log('[WISHLIST] Filtering wishlist', { total: wishlist.length, filterCategory, filterPurchased })
  const filteredWishlist = wishlist.filter((w) => {
    if (!w) { console.log('[WISHLIST] Undefined wishlist item in filter'); return false }
    const matchesCategory = filterCategory === "Semua" || w.storeType === filterCategory
    const matchesPurchased =
      filterPurchased === "ALL" ||
      (filterPurchased === "PENDING" ? w.status !== 'PURCHASED' : w.status === 'PURCHASED')
    return matchesCategory && matchesPurchased
  })

  const handleAddWishlist = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newTargetPrice) return

    const marketplaceLinks = []
    if (newMarketplaceName.trim() && newMarketplaceUrl.trim()) {
      marketplaceLinks.push({
        name: newMarketplaceName,
        url: newMarketplaceUrl,
      })
    }

    const createdWish: WishlistItem = {
      id: `wish-${Date.now()}`,
      title: newTitle,
      storeType: newStoreType,
      targetPrice: Number(newTargetPrice),
      currentPrice: Number(newCurPrice) || Number(newTargetPrice),
      marketplaceLinks,
      offlineStore: newOfflineName.trim()
        ? {
            name: newOfflineName,
            location: newOfflineLocation || "Tidak ditentukan",
            contact: newOfflineContact || undefined,
            notes: newOfflineNotes || undefined,
          }
        : undefined,
      notes: newNotes || undefined,
      status: 'PLANNING',
    }

    addWishlist(createdWish)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "FINANCE",
      title: "Wishlist Ditambahkan",
      description: `Menambahkan '${newTitle}' ke daftar impian.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setNewTitle("")
    setNewStoreType("Gadget")
    setNewTargetPrice("")
    setNewCurPrice("")
    setNewMarketplaceName("")
    setNewMarketplaceUrl("")
    setNewOfflineName("")
    setNewOfflineLocation("")
    setNewOfflineContact("")
    setNewOfflineNotes("")
    setNewNotes("")
    setShowAddModal(false)
  }

  const handleTogglePurchased = (id: string, title: string, isPurchased: boolean) => {
    toggleWishlistPurchased(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "FINANCE",
      title: isPurchased ? "Wishlist Diaktifkan" : "Wishlist Terbeli",
      description: `${
        isPurchased ? "Membatalkan pembelian" : "Membeli"
      } item '${title}' dari wishlist.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
  }

  const handleDeleteWishlist = (id: string, title: string) => {
    deleteWishlist(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "FINANCE",
      title: "Wishlist Dihapus",
      description: `Menghapus item '${title}' dari wishlist.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
  }

  // Trigger AI Saving Plan simulation
  const handleTriggerAISavingPlan = (item: WishlistItem) => {
    if (!verifyAIQuota("wishlist_saving_plan")) return

    incrementAIUsage("wishlist_saving_plan")

    // Basic calculation: save target within 10 weeks
    const price = item.currentPrice || item.targetPrice
    const weeklyTarget = Math.round(price / 10)
    
    const defaultPlan = {
      itemId: item.id,
      itemName: item.title,
      weeklySaving: weeklyTarget.toString(),
      durationWeeks: "10",
      notes: `Rekomendasi Tabungan Cerdas: Sisihkan Rp ${weeklyTarget.toLocaleString("id-ID")} setiap minggu selama 10 minggu untuk membeli "${item.title}" tanpa mengganggu dana darurat bulanan Anda.`
    }
    
    setAiOriginalPlan(defaultPlan)
    setAiWeeklySaving(defaultPlan.weeklySaving)
    setAiDurationWeeks(defaultPlan.durationWeeks)
    setAiNotes(defaultPlan.notes)
    setAiRevisionReason("")
    setShowAIModal(item)
  }

  // Save AI Saving Plan
  const handleSaveAISavingPlan = () => {
    if (!showAIModal) return

    const compiledText = `\n\n=== AI RENCANA MENABUNG ===\n- Setoran: Rp ${Number(aiWeeklySaving).toLocaleString("id-ID")}/minggu\n- Durasi: ${aiDurationWeeks} minggu\n- Detail: ${aiNotes}`
    
    // Add saving plan text to item notes
    const updatedNotes = showAIModal.notes 
      ? `${showAIModal.notes}${compiledText}`
      : compiledText.trim()

    // Mock direct update via list (since state changes updates views)
    showAIModal.notes = updatedNotes

    logAIFeedback("wishlist_saving_plan", aiOriginalPlan, {
      weeklySaving: aiWeeklySaving,
      durationWeeks: aiDurationWeeks,
      notes: aiNotes,
      revisionReason: aiRevisionReason || "Menyesuaikan kemampuan menabung bulanan user"
    })

    alert("Rencana menabung AI berhasil disimpan ke catatan impian dan umpan balik dataset terkirim!")
    setShowAIModal(null)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* HEADER */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Gift className="w-7 h-7 text-pink-500" />
            Wishlist
          </h2>
          <p className="text-zinc-555 dark:text-zinc-400 mt-1 text-xs font-semibold">
            Catat barang impian Anda, pantau pergerakan harga, serta rumuskan rencana menabung cerdas secara instan.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-lg shadow-pink-500/10 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Impian</span>
        </button>
      </motion.div>

      {/* FILTERS */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-205 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between"
      >
        <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-850 w-full sm:w-auto">
          <button
            onClick={() => setFilterPurchased("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === "ALL"
                ? "bg-white dark:bg-zinc-800 text-pink-650 dark:text-pink-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterPurchased("PENDING")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === "PENDING"
                ? "bg-white dark:bg-zinc-800 text-pink-655 dark:text-pink-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            Aktif
          </button>
          <button
            onClick={() => setFilterPurchased("PURCHASED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === "PURCHASED"
                ? "bg-white dark:bg-zinc-800 text-pink-655 dark:text-pink-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            Terbeli
          </button>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 w-full sm:w-auto">
          <Tag className="w-3.5 h-3.5 text-zinc-405 dark:text-zinc-500" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs bg-transparent focus:outline-none dark:text-white font-bold w-full border-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* WISHLIST CARDS GRID */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Wishlist items', { count: filteredWishlist.length }); return null })()}
        {filteredWishlist.map((w, idx) => {
          if (typeof console !== 'undefined') console.log('[RENDER] WishlistItem', { index: idx, id: w?.id, title: w?.title, storeType: w?.storeType, currentPrice: w?.currentPrice, targetPrice: w?.targetPrice, status: w?.status })
          const discount = (w?.targetPrice || 0) - (w?.currentPrice || 0)
          const discountPercent =
            (w?.targetPrice || 0) > 0 ? (discount / (w?.targetPrice || 1)) * 100 : 0

          return (
            <div
              key={w.id}
              className={`bg-white dark:bg-zinc-900 rounded-3xl p-5 border shadow-sm transition-all flex flex-col justify-between space-y-4 group relative overflow-hidden ${
                w.status === 'PURCHASED'
                  ? "border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5"
                  : "border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              {w.status === 'PURCHASED' && (
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/85 text-emerald-600 dark:text-emerald-450 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider border border-emerald-200 dark:border-emerald-900/30 z-10">
                  <CheckCircle className="w-3 h-3" />
                  <span>Terbeli</span>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-955/35 px-2.5 py-0.5 rounded-full uppercase border border-pink-100 dark:border-pink-900/20">
                    {w.storeType}
                  </span>

                  {w.status !== 'PURCHASED' && discount > 0 && (
                    <span className="flex items-center gap-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900/20 animate-pulse">
                      <TrendingDown className="w-3 h-3" />
                      <span>Turun {discountPercent.toFixed(0)}%</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className={`text-xs font-bold leading-tight ${w.status === 'PURCHASED' ? "line-through text-zinc-450 dark:text-zinc-500" : "text-zinc-900 dark:text-white"}`}>
                    {w.title}
                  </h3>
                  <pre className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1.5 font-semibold font-sans whitespace-pre-wrap leading-relaxed">
                    {w.notes || "Tidak ada catatan tambahan."}
                  </pre>
                </div>

                <div className="bg-zinc-50/50 dark:bg-zinc-950/40 p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400 font-semibold">Harga Estimasi</span>
                    <span className="font-bold text-zinc-550 dark:text-zinc-450 line-through">
                      {formatCurrency(w.targetPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-550 dark:text-zinc-400 font-bold">Harga Saat Ini</span>
                    <span className="font-black text-zinc-900 dark:text-white">
                      {formatCurrency(w.currentPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stores & Action Buttons */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-850 space-y-3">
                {(w.marketplaceLinks.length > 0 || w.offlineStore) && (
                  <div className="flex flex-col gap-2">
                    {w.marketplaceLinks.map((link) => (
                      <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-650 hover:text-pink-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800 px-2.5 py-1 rounded-lg transition-colors w-fit"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-pink-500" />
                        <span>{link.name}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                    {w.offlineStore && (
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-[9px] font-semibold text-zinc-600 dark:text-zinc-400 space-y-1">
                        <div className="flex items-center gap-1 font-bold text-zinc-900 dark:text-white">
                          <Store className="w-3.5 h-3.5 text-violet-500" />
                          <span>{typeof w.offlineStore === "string" ? w.offlineStore : w.offlineStore.name}</span>
                        </div>
                        {typeof w.offlineStore === "object" && (
                          <>
                            <p className="flex items-start gap-1">
                              <span className="text-zinc-405">Lokasi:</span> {w.offlineStore.location}
                            </p>
                            {w.offlineStore.contact && (
                              <p className="flex items-start gap-1">
                                <span className="text-zinc-405">Kontak:</span> {w.offlineStore.contact}
                              </p>
                            )}
                            {w.offlineStore.notes && (
                              <p className="flex items-start gap-1 italic text-zinc-450">
                                <span className="text-zinc-405 not-italic">Info:</span> &quot;{w.offlineStore.notes}&quot;
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Card Actions */}
                <div className="flex justify-between items-center pt-1 gap-2">
                  <button
                    onClick={() => handleDeleteWishlist(w.id, w.title)}
                    className="p-1.5 hover:text-red-500 rounded text-zinc-400 dark:hover:text-red-400 transition-colors shrink-0"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex gap-1.5 w-full justify-end">
                    {w.status !== 'PURCHASED' && (
                      <button
                        onClick={() => handleTriggerAISavingPlan(w)}
                        className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-xl border bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800"
                        title="✨ Rencana Menabung AI"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
                        <span>AI Plan</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleTogglePurchased(w.id, w.title, w.status === 'PURCHASED')}
                      className={`text-[10px] font-black px-3 py-1.5 rounded-xl border active:scale-95 transition-all shadow-sm ${
                        w.status === 'PURCHASED'
                          ? "bg-zinc-100 dark:bg-zinc-850 hover:bg-zinc-200 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800"
                          : "bg-pink-600 hover:bg-pink-500 text-white border-pink-650"
                      }`}
                    >
                      {w.status === 'PURCHASED' ? "Aktifkan" : "Terbeli"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
        {filteredWishlist.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-zinc-405 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
            <Gift className="w-10 h-10 text-zinc-350 mb-2" />
            <p className="text-xs">Belum ada barang impian.</p>
          </div>
        )}
      </motion.div>

      {/* ADD WISHLIST MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-605 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-zinc-950 dark:text-white mb-4">
                Tambah Barang Impian Baru
              </h3>

              <form onSubmit={handleAddWishlist} className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Nama Barang
                    </label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Contoh: Steam Deck OLED"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      Kategori
                    </label>
                    <input
                      type="text"
                      required
                      value={newStoreType}
                      onChange={(e) => setNewStoreType(e.target.value)}
                      placeholder="Contoh: Gaming, Gadget"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Harga Estimasi (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      value={newTargetPrice}
                      onChange={(e) => setNewTargetPrice(e.target.value)}
                      placeholder="Contoh: 11500000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-455 mb-1">
                      Harga Saat Ini (Rp)
                    </label>
                    <input
                      type="number"
                      value={newCurPrice}
                      onChange={(e) => setNewCurPrice(e.target.value)}
                      placeholder="Kosongkan jika sama"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      Nama Toko Online (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newMarketplaceName}
                      onChange={(e) => setNewMarketplaceName(e.target.value)}
                      placeholder="Contoh: Tokopedia"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      URL Toko Online (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newMarketplaceUrl}
                      onChange={(e) => setNewMarketplaceUrl(e.target.value)}
                      placeholder="https://tokopedia.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                    />
                  </div>
                </div>

                {/* Extended offline store sub-form */}
                <div className="p-4 bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 rounded-2xl space-y-3">
                  <span className="text-[9px] uppercase font-black text-violet-500 tracking-wider flex items-center gap-1">
                    <Store className="w-3.5 h-3.5" /> Detail Toko Offline (Opsional)
                  </span>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Nama Toko</label>
                      <input
                        type="text"
                        value={newOfflineName}
                        onChange={(e) => setNewOfflineName(e.target.value)}
                        placeholder="Contoh: Erafone Store"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-455 mb-0.5">Lokasi Mall / Alamat</label>
                      <input
                        type="text"
                        value={newOfflineLocation}
                        onChange={(e) => setNewOfflineLocation(e.target.value)}
                        placeholder="Contoh: Grand Indonesia Lt 3"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-455 mb-0.5">Kontak Sales / Telepon</label>
                      <input
                        type="text"
                        value={newOfflineContact}
                        onChange={(e) => setNewOfflineContact(e.target.value)}
                        placeholder="Contoh: 0812-3456-7890"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-455 mb-0.5">Catatan Khusus Toko</label>
                      <input
                        type="text"
                        value={newOfflineNotes}
                        onChange={(e) => setNewOfflineNotes(e.target.value)}
                        placeholder="Contoh: Garansi resmi TAM"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                    Catatan Utama Wishlist
                  </label>
                  <textarea
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Catatan tambahan seperti alasan ingin beli..."
                    rows={2}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white resize-none font-semibold"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-pink-650 hover:bg-pink-600 text-white rounded-xl font-extrabold transition-all shadow-md"
                  >
                    Simpan Wishlist
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI SAVING PLAN MODAL */}
      <AnimatePresence>
        {showAIModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              variants={backdrop}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Rencana Menabung Impian
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-405 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-pink-500/10 border border-pink-500/20 p-4 rounded-2xl text-[10px] text-zinc-650 dark:text-zinc-300 font-semibold leading-relaxed">
                {aiNotes}
              </div>

              <div className="space-y-4 text-xs font-semibold">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Sesuaikan Alokasi Tabungan (Edit):</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Setoran Tabungan Mingguan (Rp)</label>
                    <input
                      type="number"
                      value={aiWeeklySaving}
                      onChange={(e) => setAiWeeklySaving(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Proyeksi Durasi (Minggu)</label>
                    <input
                      type="number"
                      value={aiDurationWeeks}
                      onChange={(e) => setAiDurationWeeks(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-550">
                    Mengapa Anda Merevisi Rencana Menabung Ini? (Untuk AI Learning)
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: Saya ingin menabung lebih cepat dengan menyisihkan Rp 1jt/minggu..."
                    value={aiRevisionReason}
                    onChange={(e) => setAiRevisionReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3 text-xs">
                <button
                  onClick={() => setShowAIModal(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAISavingPlan}
                  className="flex-1 py-2.5 bg-pink-650 hover:bg-pink-600 text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan Rencana &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
