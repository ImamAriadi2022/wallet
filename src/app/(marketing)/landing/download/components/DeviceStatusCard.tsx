"use client"

import { motion } from "framer-motion"
import { Smartphone, Monitor, CheckCircle2, AlertCircle } from "lucide-react"
import type { DeviceInfo } from "@/types"

interface Props {
  deviceInfo: DeviceInfo
}

export default function DeviceStatusCard({ deviceInfo }: Props) {
  const icon = deviceInfo.deviceType === "mobile" || deviceInfo.deviceType === "tablet"
    ? <Smartphone className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
    : <Monitor className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />

  return (
    <section className="px-4 sm:px-6 max-w-4xl mx-auto -mt-6 mb-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-[10px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center">
              {icon}
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)] font-medium">Perangkat Anda</p>
              <p className="font-semibold text-[var(--text-primary)]">{deviceInfo.osVersion || "Perangkat"}</p>
              <p className="text-xs text-[var(--text-secondary)]">{deviceInfo.browser}</p>
            </div>
          </div>
          {deviceInfo.isInstallSupported ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />
              <span className="text-xs font-medium text-[var(--success)]">Instalasi Langsung Didukung</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]">
              <AlertCircle className="w-4 h-4 text-[var(--warning)]" strokeWidth={1.75} />
              <span className="text-xs font-medium text-[var(--warning)]">Membutuhkan Instalasi Manual</span>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  )
}
