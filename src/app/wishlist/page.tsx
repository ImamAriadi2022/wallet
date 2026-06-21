'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import {
  Gift,
  Plus,
  X,
  ShoppingBag,
  ExternalLink,
  Store,
  Tag,
  TrendingDown,
  Trash2,
  CheckCircle,
} from 'lucide-react'
import { WishlistItem } from '@/types'
import { formatCurrency } from '@/lib/formatter'

export default function WishlistPage() {
  const { wishlist, addWishlist, toggleWishlistPurchased, deleteWishlist, addActivityLog } =
    useApp()

  const [showAddModal, setShowAddModal] = useState(false)
  const [filterCategory, setFilterCategory] = useState('Semua')
  const [filterPurchased, setFilterPurchased] = useState<'ALL' | 'PENDING' | 'PURCHASED'>('ALL')

  // Form State
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('Gadget')
  const [newEstPrice, setNewEstPrice] = useState('')
  const [newCurPrice, setNewCurPrice] = useState('')
  const [newMarketplaceName, setNewMarketplaceName] = useState('')
  const [newMarketplaceUrl, setNewMarketplaceUrl] = useState('')
  
  // Offline store details form states
  const [newOfflineName, setNewOfflineName] = useState('')
  const [newOfflineLocation, setNewOfflineLocation] = useState('')
  const [newOfflineContact, setNewOfflineContact] = useState('')
  const [newOfflineNotes, setNewOfflineNotes] = useState('')

  const [newNotes, setNewNotes] = useState('')

  // Unique categories for filter dropdown
  const categories = ['Semua', ...Array.from(new Set(wishlist.map((w) => w.category)))]

  // Filter logic
  const filteredWishlist = wishlist.filter((w) => {
    const matchesCategory = filterCategory === 'Semua' || w.category === filterCategory
    const matchesPurchased =
      filterPurchased === 'ALL' ||
      (filterPurchased === 'PENDING' ? !w.isPurchased : w.isPurchased)
    return matchesCategory && matchesPurchased
  })

  const handleAddWishlist = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newEstPrice) return

    const marketplaceLinks = []
    if (newMarketplaceName.trim() && newMarketplaceUrl.trim()) {
      marketplaceLinks.push({
        name: newMarketplaceName,
        url: newMarketplaceUrl,
      })
    }

    const createdWish: WishlistItem = {
      id: `wish-${Date.now()}`,
      name: newName,
      category: newCategory,
      estimatedPrice: Number(newEstPrice),
      currentPrice: Number(newCurPrice) || Number(newEstPrice),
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
      isPurchased: false,
    }

    addWishlist(createdWish)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: 'Wishlist Ditambahkan',
      description: `Menambahkan '${newName}' ke daftar impian.`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    })

    setNewName('')
    setNewCategory('Gadget')
    setNewEstPrice('')
    setNewCurPrice('')
    setNewMarketplaceName('')
    setNewMarketplaceUrl('')
    setNewOfflineName('')
    setNewOfflineLocation('')
    setNewOfflineContact('')
    setNewOfflineNotes('')
    setNewNotes('')
    setShowAddModal(false)
  }

  const handleTogglePurchased = (id: string, name: string, isPurchased: boolean) => {
    toggleWishlistPurchased(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: isPurchased ? 'Wishlist Diaktifkan' : 'Wishlist Terbeli',
      description: `${
        isPurchased ? 'Membatalkan pembelian' : 'Membeli'
      } item '${name}' dari wishlist.`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    })
  }

  const handleDeleteWishlist = (id: string, name: string) => {
    deleteWishlist(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: 'Wishlist Dihapus',
      description: `Menghapus item '${name}' dari wishlist.`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    })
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
    show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto"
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
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-xs font-semibold">
            Catat barang impian Anda, pantau pergerakan harga, serta kelola detail store online & offline.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-pink-650 hover:bg-pink-600 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-lg shadow-pink-500/10 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Impian</span>
        </button>
      </motion.div>

      {/* FILTERS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-4 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between"
      >
        {/* Status Tab buttons */}
        <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/85 w-full sm:w-auto">
          <button
            onClick={() => setFilterPurchased('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === 'ALL'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterPurchased('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === 'PENDING'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Aktif
          </button>
          <button
            onClick={() => setFilterPurchased('PURCHASED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial ${
              filterPurchased === 'PURCHASED'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Terbeli
          </button>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 w-full sm:w-auto">
          <Tag className="w-3.5 h-3.5 text-zinc-450 dark:text-zinc-500" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs bg-transparent focus:outline-none dark:text-white font-medium w-full border-none"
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
        {filteredWishlist.map((w) => {
          const discount = w.estimatedPrice - w.currentPrice
          const discountPercent =
            w.estimatedPrice > 0 ? (discount / w.estimatedPrice) * 100 : 0

          return (
            <div
              key={w.id}
              className={`glass-card rounded-3xl p-5 border shadow-sm transition-all flex flex-col justify-between space-y-4 group relative overflow-hidden ${
                w.isPurchased
                  ? 'border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5'
                  : 'border-zinc-200/50 dark:border-zinc-800/80'
              }`}
            >
              {/* Purchased Stamp overlay */}
              {w.isPurchased && (
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider border border-emerald-200 dark:border-emerald-900/30 z-10">
                  <CheckCircle className="w-3 h-3" />
                  <span>Terbeli</span>
                </div>
              )}

              <div className="space-y-3">
                {/* Category & Badge */}
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/30 px-2.5 py-0.5 rounded-full uppercase border border-pink-100 dark:border-pink-900/20">
                    {w.category}
                  </span>

                  {/* Price cut badge */}
                  {!w.isPurchased && discount > 0 && (
                    <span className="flex items-center gap-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900/20 animate-pulse">
                      <TrendingDown className="w-3 h-3" />
                      <span>Turun {discountPercent.toFixed(0)}%</span>
                    </span>
                  )}
                </div>

                {/* Item Name */}
                <div>
                  <h3
                    className={`text-xs font-bold leading-tight ${
                      w.isPurchased
                        ? 'line-through text-zinc-450 dark:text-zinc-500'
                        : 'text-zinc-900 dark:text-white'
                    }`}
                  >
                    {w.name}
                  </h3>
                  <p className="text-[10px] text-zinc-450 dark:text-zinc-400 mt-1 line-clamp-3 leading-relaxed font-semibold">
                    {w.notes || 'Tidak ada catatan tambahan.'}
                  </p>
                </div>

                {/* Pricing info */}
                <div className="bg-zinc-50/50 dark:bg-zinc-900/40 p-3 rounded-xl border border-zinc-100/50 dark:border-zinc-800/40 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-405 font-semibold">Harga Estimasi</span>
                    <span className="font-bold text-zinc-500 dark:text-zinc-400 line-through">
                      {formatCurrency(w.estimatedPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400 font-bold">Harga Saat Ini</span>
                    <span className="font-black text-zinc-900 dark:text-white">
                      {formatCurrency(w.currentPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stores & Action Buttons */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-850 space-y-3">
                {/* Store links & details */}
                {(w.marketplaceLinks.length > 0 || w.offlineStore) && (
                  <div className="flex flex-col gap-2">
                    {w.marketplaceLinks.map((link) => (
                      <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-650 hover:text-pink-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg transition-colors w-fit"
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
                          <span>{typeof w.offlineStore === 'string' ? w.offlineStore : w.offlineStore.name}</span>
                        </div>
                        {typeof w.offlineStore === 'object' && (
                          <>
                            <p className="flex items-start gap-1">
                              <span className="text-zinc-400">Lokasi:</span> {w.offlineStore.location}
                            </p>
                            {w.offlineStore.contact && (
                              <p className="flex items-start gap-1">
                                <span className="text-zinc-400">Kontak:</span> {w.offlineStore.contact}
                              </p>
                            )}
                            {w.offlineStore.notes && (
                              <p className="flex items-start gap-1 italic text-zinc-450">
                                <span className="text-zinc-400 not-italic">Info:</span> &quot;{w.offlineStore.notes}&quot;
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Card Actions */}
                <div className="flex justify-between items-center pt-1">
                  <button
                    onClick={() => handleDeleteWishlist(w.id, w.name)}
                    className="p-1.5 hover:text-red-500 rounded text-zinc-400 dark:hover:text-red-400 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleTogglePurchased(w.id, w.name, w.isPurchased)}
                    className={`text-xs font-black px-3.5 py-1.5 rounded-xl border active:scale-95 transition-all shadow-sm ${
                      w.isPurchased
                        ? 'bg-zinc-100 dark:bg-zinc-850 hover:bg-zinc-200 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
                        : 'bg-pink-650 hover:bg-pink-600 text-white border-pink-600'
                    }`}
                  >
                    {w.isPurchased ? 'Buka Kembali' : 'Tandai Terbeli'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
        {filteredWishlist.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
            <Gift className="w-10 h-10 text-zinc-350 mb-2" />
            <p className="text-xs">Belum ada barang impian.</p>
          </div>
        )}
      </motion.div>

      {/* ADD WISHLIST MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-zinc-950 dark:text-white mb-4">
                Tambah Barang Impian Baru
              </h3>

              <form onSubmit={handleAddWishlist} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Nama Barang
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Contoh: Steam Deck OLED"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      Kategori
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Contoh: Gaming, Gadget"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Harga Estimasi (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      value={newEstPrice}
                      onChange={(e) => setNewEstPrice(e.target.value)}
                      placeholder="Contoh: 11500000"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      Harga Saat Ini (Rp)
                    </label>
                    <input
                      type="number"
                      value={newCurPrice}
                      onChange={(e) => setNewCurPrice(e.target.value)}
                      placeholder="Kosongkan jika sama"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                      Nama Toko Online (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newMarketplaceName}
                      onChange={(e) => setNewMarketplaceName(e.target.value)}
                      placeholder="Contoh: Tokopedia"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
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
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                {/* Extended offline store sub-form */}
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-3">
                  <span className="text-[9px] uppercase font-black text-violet-500 tracking-wider flex items-center gap-1">
                    <Store className="w-3.5 h-3.5" /> Detail Toko Offline (Opsional)
                  </span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-400 mb-0.5">Nama Toko</label>
                      <input
                        type="text"
                        value={newOfflineName}
                        onChange={(e) => setNewOfflineName(e.target.value)}
                        placeholder="Contoh: Legion Store"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-450 mb-0.5">Lokasi Mall / Alamat</label>
                      <input
                        type="text"
                        value={newOfflineLocation}
                        onChange={(e) => setNewOfflineLocation(e.target.value)}
                        placeholder="Contoh: Mall Ratu Indah Lt 2"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-450 mb-0.5">Kontak Sales / Telepon</label>
                      <input
                        type="text"
                        value={newOfflineContact}
                        onChange={(e) => setNewOfflineContact(e.target.value)}
                        placeholder="Contoh: 0812-3456-7890"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-zinc-450 mb-0.5">Catatan Khusus Toko</label>
                      <input
                        type="text"
                        value={newOfflineNotes}
                        onChange={(e) => setNewOfflineNotes(e.target.value)}
                        placeholder="Contoh: Stok warna hitam sisa 2"
                        className="w-full px-3 py-1.8 text-[11px] rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 mb-1">
                    Catatan Utama Wishlist
                  </label>
                  <textarea
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Catatan tambahan seperti alasan ingin beli..."
                    rows={2}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-pink-650 hover:bg-pink-600 text-white rounded-xl text-xs font-extrabold transition-colors shadow-md"
                  >
                    Simpan Wishlist
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
