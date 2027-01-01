"use client"

import React from "react"
import { AlertTriangle } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import { motion, AnimatePresence } from "framer-motion"

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "danger" | "warning" | "default"
  loading?: boolean
}

const variantColors: Record<string, string> = {
  danger: colors.danger.bg,
  warning: colors.warning.bg,
  default: colors.primary.bg,
}

const variantHover: Record<string, string> = {
  danger: colors.danger.hover,
  warning: colors.warning.hover,
  default: colors.primary.hover,
}

export function ConfirmDialog({
  open, onClose, onConfirm, title = "Konfirmasi",
  message, confirmLabel = "Ya, Lanjutkan", cancelLabel = "Batal",
  variant = "danger", loading,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn("fixed inset-0", colors.background.overlay, "backdrop-blur-sm")}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn("relative w-full max-w-md p-6 space-y-4", colors.background.card, radius.dialog, shadows.modal)}
          >
            <div className="flex items-start gap-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", `${variant === "danger" ? "bg-red-500/10" : "bg-amber-500/10"}`, variant === "danger" ? colors.danger.text : colors.warning.text)}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className={cn(typography.title.large, colors.text.primary)}>{title}</h3>
                <p className={cn(typography.body.medium, colors.text.secondary, "mt-1")}>{message}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] rounded-[8px] cursor-pointer"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                disabled={loading}
                className={cn("px-4 py-2 text-sm font-medium text-white transition-all", variantColors[variant], variantHover[variant], radius.lg, "disabled:opacity-50")}
              >
                {loading ? "Memproses..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
