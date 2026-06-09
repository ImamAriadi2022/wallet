"use client"

import { motion } from "framer-motion"
import { Upload, FileText, ImageIcon, CheckCircle, Store, Calendar, Tag, DollarSign, Receipt } from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } }
}

export default function OcrPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <FileText className="w-8 h-8 text-violet-500" />
          OCR Scanner
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Scan struk belanja dan otomatis catat transaksi
        </p>
      </div>

      {/* UPLOAD AREA */}
      <motion.div variants={itemVariants}>
        <div className="glass-card rounded-3xl p-10 shadow-md border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-400 dark:hover:border-violet-500 transition-all duration-300 cursor-pointer group">
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="w-16 h-16 rounded-2xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Upload className="w-7 h-7" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
                Upload Gambar Struk
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                Tap untuk memilih gambar &mdash; JPG, PNG, atau PDF
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* PREVIEW & RESULT SIDEBYSIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* PREVIEW */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-violet-500" />
            Preview
          </h3>
          <div className="w-full aspect-[4/3] rounded-2xl bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-900 flex flex-col items-center justify-center gap-3 border border-zinc-300/50 dark:border-zinc-700/50">
            <div className="w-14 h-14 rounded-xl bg-white/60 dark:bg-zinc-800/60 text-zinc-400 dark:text-zinc-600 flex items-center justify-center">
              <Receipt className="w-7 h-7" />
            </div>
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-600">
              Hasil scan akan tampil di sini
            </p>
          </div>
        </motion.div>

        {/* RESULT */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              Hasil Scan
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50">
              Terdeteksi
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3">
              <Store className="w-5 h-5 text-violet-500 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Merchant
                </p>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">
                  Indomaret
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3">
              <Calendar className="w-5 h-5 text-violet-500 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Tanggal
                </p>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">
                  5 Juni 2026
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3">
              <DollarSign className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Total
                </p>
                <p className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
                  Rp 125.000
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3">
              <Tag className="w-5 h-5 text-violet-500 flex-shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Kategori
                </p>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">
                  Makanan
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* SUBMIT BUTTON */}
      <motion.div variants={itemVariants}>
        <button className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white font-bold text-base shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all duration-300 active:scale-[0.98] cursor-pointer">
          Simpan Transaksi
        </button>
      </motion.div>
    </motion.div>
  )
}
