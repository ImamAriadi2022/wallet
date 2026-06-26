"use client"

import { motion } from "framer-motion"
import { Smartphone, Monitor, CheckCircle2, AlertCircle } from "lucide-react"
import type { DeviceInfo } from "@/types"

interface Props {
  deviceInfo: DeviceInfo
}

export default function DeviceStatusCard({ deviceInfo }: Props) {
  const icon = deviceInfo.deviceType === "mobile" || deviceInfo.deviceType === "tablet"
    ? <Smartphone className="w-6 h-6 text-violet-400" />
    : <Monitor className="w-6 h-6 text-violet-400" />

  return (
    <section className="px-4 max-w-4xl mx-auto -mt-8 mb-20">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center">
              {icon}
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium">Perangkat Anda</p>
              <p className="font-bold text-white">{deviceInfo.osVersion || "Perangkat"}</p>
              <p className="text-xs text-zinc-500">{deviceInfo.browser}</p>
            </div>
          </div>
          {deviceInfo.isInstallSupported ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-400">Instalasi Langsung Didukung</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-400">Membutuhkan Instalasi Manual</span>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  )
}
