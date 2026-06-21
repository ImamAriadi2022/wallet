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
  const [newOfflineStore, setNewOfflineStore] = useState('')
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
      offlineStore: newOfflineStore || undefined,
      notes: newNotes || undefined,
      isPurchased: false,
    }

    addWishlist(createdWish)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: 'Wishlist Ditambahkan',
      description: `Menambahkan '${newName}' ke daftar impian.`,
      timestamp: new Date().toISOString(),
    })

    setNewName('')
    setNewCategory('Gadget')
    setNewEstPrice('')
    setNewCurPrice('')
    setNewMarketplaceName('')
    setNewMarketplaceUrl('')
    setNewOfflineStore('')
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
      timestamp: new Date().toISOString(),
    })
  }

  const handleDeleteWishlist = (id: string, name: string) => {
    deleteWishlist(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: 'Wishlist Dihapus',
      description: `Menghapus item '${name}' dari wishlist.`,
      timestamp: new Date().toISOString(),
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
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Gift className="w-8 h-8 text-pink-500" />
            Wishlist
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Catat barang impian Anda, pantau pergerakan harga, dan tandai jika sudah terbeli.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-pink-550 to-pink-650 text-white bg-pink-600 px-4 py-2 rounded-xl text-xs font-extrabold hover:bg-pink-700 shadow-lg shadow-pink-500/10 active:scale-95 transition-all w-fit"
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
            className="text-xs bg-transparent focus:outline-none dark:text-white font-medium w-full"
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
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider border border-emerald-200 dark:border-emerald-900/30">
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
                    className={`text-sm font-black leading-snug ${
                      w.isPurchased
                        ? 'line-through text-zinc-400 dark:text-zinc-500'
                        : 'text-zinc-900 dark:text-white'
                    }`}
                  >
                    {w.name}
                  </h3>
                  <p className="text-[10px] text-zinc-450 dark:text-zinc-400 mt-1 line-clamp-3 leading-relaxed">
                    {w.notes || 'Tidak ada catatan tambahan.'}
                  </p>
                </div>

                {/* Pricing info */}
                <div className="bg-zinc-50/50 dark:bg-zinc-900/40 p-3 rounded-xl border border-zinc-100/50 dark:border-zinc-800/40 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400 font-semibold">Harga Estimasi</span>
                    <span className="font-bold text-zinc-600 dark:text-zinc-400 line-through">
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
                {/* Store links */}
                {(w.marketplaceLinks.length > 0 || w.offlineStore) && (
                  <div className="flex flex-wrap gap-1.5">
                    {w.marketplaceLinks.map((link) => (
                      <a
                        key={link.name}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 hover:text-pink-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 px-2 py-1 rounded-lg transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{link.name}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                    {w.offlineStore && (
                      <span className="flex items-center gap-1 text-[9px] font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 px-2 py-1 rounded-lg">
                        <Store className="w-3.5 h-3.5" />
                        <span>{w.offlineStore}</span>
                      </span>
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
                        : 'bg-gradient-to-r from-pink-600 to-pink-550 hover:from-pink-700 text-white border-pink-600 hover:shadow-pink-500/10'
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
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-zinc-400">
            <Gift className="w-12 h-12 text-zinc-300 mb-2" />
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
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-black text-zinc-950 dark:text-white mb-4">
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
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Kategori
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Contoh: Gaming, Gadget"
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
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
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Harga Saat Ini (Rp)
                    </label>
                    <input
                      type="number"
                      value={newCurPrice}
                      onChange={(e) => setNewCurPrice(e.target.value)}
                      placeholder="Kosongkan jika sama"
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Nama Toko Online (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newMarketplaceName}
                      onChange={(e) => setNewMarketplaceName(e.target.value)}
                      placeholder="Contoh: Tokopedia"
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      URL Toko Online (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newMarketplaceUrl}
                      onChange={(e) => setNewMarketplaceUrl(e.target.value)}
                      placeholder="https://tokopedia.com/..."
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Nama Toko Offline (Opsional)
                  </label>
                  <input
                    type="text"
                    value={newOfflineStore}
                    onChange={(e) => setNewOfflineStore(e.target.value)}
                    placeholder="Contoh: Legion Store Jakarta"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Catatan
                  </label>
                  <textarea
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Catatan tambahan seperti alasan ingin beli..."
                    rows={2}
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-pink-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-pink-600 to-pink-550 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-pink-500/10 transition-colors"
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
