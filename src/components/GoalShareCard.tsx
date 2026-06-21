"use client"

import React from "react"
import { Trophy, Target, Sparkles } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

export interface GoalShareCardProps {
  goalName: string
  category: string
  targetAmount: number
  currentAmount: number
  percentage: number
  daysSaving?: number
  averageSaving?: number
  quote?: string
  mode: "story" | "feed"
  color?: string
  isExport?: boolean
}

export default function GoalShareCard({
  goalName,
  category,
  targetAmount,
  currentAmount,
  percentage,
  daysSaving = 120,
  averageSaving,
  quote,
  mode,
  color = "#8b5cf6",
  isExport = false,
}: GoalShareCardProps) {
  const isDone = percentage >= 100
  const isFinancial = category === "FINANCIAL" || category === "Keuangan" || category === ""

  // Fallback quote if none provided
  const motivationalQuote = quote || (isDone
    ? "Target besar dicapai oleh langkah kecil yang konsisten."
    : "Disiplin hari ini adalah kebebasan di masa depan.")

  // Calculate default average saving if not provided
  const displayAverage = averageSaving || (daysSaving > 0 ? Math.round(currentAmount / daysSaving) : 0)

  // Sizing definitions depending on preview vs. export
  const cardWidth = isExport ? (mode === "story" ? "1080px" : "1080px") : "100%"
  const cardHeight = isExport ? (mode === "story" ? "1920px" : "1350px") : "100%"

  // Styling scales based on preview vs export
  const textTitleScale = isExport ? "text-6xl" : "text-lg"
  const textSubScale = isExport ? "text-3xl" : "text-[10px]"
  const textQuoteScale = isExport ? "text-4xl" : "text-[10px]"
  const textBadgeScale = isExport ? "text-2xl px-5 py-2.5 rounded-full" : "text-[8px] px-2 py-0.5 rounded-md"
  const iconTrophyScale = isExport ? "w-28 h-28" : "w-10 h-10"
  const iconTrophyBoxScale = isExport ? "w-40 h-40 rounded-3xl" : "w-14 h-14 rounded-xl"
  const circularRingRadius = isExport ? 90 : 38
  const circularStrokeWidth = isExport ? 16 : 7
  const strokeDashArray = 2 * Math.PI * circularRingRadius
  const strokeDashOffset = strokeDashArray - (Math.min(percentage, 100) / 100) * strokeDashArray

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden bg-zinc-950 text-white font-sans select-none border border-zinc-800 shadow-2xl"
      style={{
        width: cardWidth,
        height: cardHeight,
        padding: isExport ? (mode === "story" ? "96px 80px" : "70px 80px") : "20px 16px",
        borderRadius: isExport ? "48px" : "24px",
      }}
    >
      {/* Background glow effects */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          background: `
            radial-gradient(circle at 80% 20%, ${color}45 0%, transparent 60%),
            radial-gradient(circle at 10% 80%, ${color}25 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, #000000 0%, #09090b 100%)
          `,
        }}
      />

      {/* Decorative Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)]"
        style={{
          backgroundSize: isExport ? "64px 64px" : "20px 20px",
        }}
      />

      {/* Success Confetti Overlay */}
      {isDone && (
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <svg className="w-full h-full">
            {/* Draw floating geometric confetti */}
            <circle cx={isExport ? "100" : "30"} cy={isExport ? "200" : "50"} r={isExport ? "16" : "5"} fill={color} opacity="0.6" />
            <rect x={isExport ? "900" : "270"} y={isExport ? "300" : "80"} width={isExport ? "24" : "8"} height={isExport ? "24" : "8"} fill="#10b981" transform="rotate(45)" opacity="0.5" />
            <polygon points={isExport ? "500,150 515,180 485,180" : "150,40 155,50 145,50"} fill="#f59e0b" opacity="0.5" />
            <circle cx={isExport ? "850" : "250"} cy={isExport ? "1500" : "400"} r={isExport ? "20" : "6"} fill={color} opacity="0.7" />
            <rect x={isExport ? "150" : "40"} y={isExport ? "1200" : "320"} width={isExport ? "30" : "10"} height={isExport ? "10" : "3.5"} fill="#3b82f6" transform="rotate(15)" opacity="0.6" />
            <circle cx={isExport ? "950" : "280"} cy={isExport ? "800" : "220"} r={isExport ? "12" : "4"} fill="#ec4899" opacity="0.8" />
          </svg>
        </div>
      )}

      {/* 1. Header Area */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/60" style={{ paddingBottom: isExport ? "32px" : "12px" }}>
        <div className="flex items-center" style={{ gap: isExport ? "20px" : "8px" }}>
          <div
            className="flex items-center justify-center font-black"
            style={{
              width: isExport ? "64px" : "22px",
              height: isExport ? "64px" : "22px",
              borderRadius: isExport ? "16px" : "6px",
              backgroundColor: `${color}20`,
              color: color,
              border: `1px solid ${color}40`,
              fontSize: isExport ? "28px" : "10px",
            }}
          >
            N
          </div>
          <span className={`font-black tracking-widest text-zinc-350 uppercase ${textSubScale}`}>NEXAI OS</span>
        </div>
        <div className="flex items-center" style={{ gap: isExport ? "12px" : "4px" }}>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" style={{ width: isExport ? "12px" : "6px", height: isExport ? "12px" : "6px" }} />
          <span className={`font-bold uppercase tracking-wider text-zinc-450 ${textSubScale}`}>VERIFIED ACHIEVEMENT</span>
        </div>
      </div>

      {/* 2. Visual Center Content */}
      <div className="relative z-10 flex flex-col items-center text-center flex-1 justify-center" style={{ gap: isExport ? "48px" : "16px", margin: isExport ? "48px 0" : "12px 0" }}>
        {/* Trophy emblem box */}
        <div
          className={`flex items-center justify-center border shadow-2xl relative ${iconTrophyBoxScale}`}
          style={{
            backgroundColor: `${color}10`,
            color: color,
            borderColor: `${color}30`,
            boxShadow: `0 0 ${isExport ? "80px" : "20px"} ${color}15`,
          }}
        >
          {isDone ? (
            <Trophy className={`${iconTrophyScale} animate-bounce`} style={{ animationDuration: "3s" }} />
          ) : (
            <Target className={`${iconTrophyScale} animate-pulse`} />
          )}

          {/* Sparkle icons around medal */}
          {isDone && (
            <>
              <Sparkles className="absolute text-yellow-450 animate-pulse" style={{ width: isExport ? "40px" : "14px", height: isExport ? "40px" : "14px", top: "-10%", left: "-10%" }} />
              <Sparkles className="absolute text-yellow-450 animate-pulse" style={{ width: isExport ? "30px" : "10px", height: isExport ? "30px" : "10px", bottom: "-5%", right: "-15%", animationDelay: "0.5s" }} />
            </>
          )}
        </div>

        {/* Badge & Title */}
        <div className="space-y-2" style={{ marginTop: isExport ? "16px" : "4px" }}>
          <span
            className={`font-black tracking-widest uppercase inline-block border ${textBadgeScale} ${
              isDone
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
            }`}
          >
            {isDone ? "🎉 Target Tercapai" : "🔥 Progress Target"}
          </span>
          <h2 className={`font-black tracking-tight text-white leading-tight max-w-xl ${textTitleScale}`} style={{ marginTop: isExport ? "16px" : "6px" }}>
            {goalName}
          </h2>
          <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>
            {isFinancial ? "Financial Target" : `${category} Target`}
          </span>
        </div>

        {/* Circular Progress Dial */}
        <div className="relative flex items-center justify-center" style={{ margin: isExport ? "48px 0" : "16px 0" }}>
          <svg
            width={isExport ? "320" : "120"}
            height={isExport ? "320" : "120"}
            viewBox={isExport ? "0 0 200 200" : "0 0 100 100"}
            className="transform -rotate-90"
          >
            {/* Background circle */}
            <circle
              cx={isExport ? "100" : "50"}
              cy={isExport ? "100" : "50"}
              r={circularRingRadius}
              fill="transparent"
              stroke="#18181b"
              strokeWidth={circularStrokeWidth}
            />
            {/* Progress circle with glow filter */}
            <circle
              cx={isExport ? "100" : "50"}
              cy={isExport ? "100" : "50"}
              r={circularRingRadius}
              fill="transparent"
              stroke={color}
              strokeWidth={circularStrokeWidth}
              strokeDasharray={strokeDashArray}
              strokeDashoffset={strokeDashOffset}
              strokeLinecap="round"
              style={{
                filter: `drop-shadow(0 0 ${isExport ? "12px" : "4px"} ${color})`,
                transition: "stroke-dashoffset 1s ease-out",
              }}
            />
          </svg>
          {/* Inner Percentage Label */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className={`font-black text-white ${isExport ? "text-6xl" : "text-xl"}`}>
              {percentage.toFixed(0)}%
            </span>
            <span className={`font-bold text-zinc-550 uppercase tracking-widest ${isExport ? "text-lg" : "text-[6px]"}`}>
              Progress
            </span>
          </div>
        </div>
      </div>

      {/* 3. Metrics & Financial Summary */}
      <div className="relative z-10 space-y-4" style={{ gap: isExport ? "32px" : "12px" }}>
        {/* Progress Values Box */}
        <div
          className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl flex justify-between items-center"
          style={{
            padding: isExport ? "32px 48px" : "12px 16px",
            borderRadius: isExport ? "32px" : "16px",
          }}
        >
          <div className="text-left space-y-0.5">
            <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>Terkumpul</span>
            <span className={`font-extrabold text-white ${isExport ? "text-4xl" : "text-sm"}`}>
              {isFinancial ? formatCurrency(currentAmount) : `${currentAmount}%`}
            </span>
          </div>
          <div className="text-right space-y-0.5">
            <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>Sasaran</span>
            <span className={`font-extrabold text-zinc-300 ${isExport ? "text-4xl" : "text-sm"}`}>
              {isFinancial ? formatCurrency(targetAmount) : `${targetAmount}%`}
            </span>
          </div>
        </div>

        {/* Achievement Statistics (Savings Metrics) */}
        {isFinancial && (
          <div
            className="grid grid-cols-2 gap-3"
            style={{
              gap: isExport ? "24px" : "10px",
            }}
          >
            <div
              className="bg-zinc-900/40 border border-zinc-800/40 text-center"
              style={{
                padding: isExport ? "24px" : "8px",
                borderRadius: isExport ? "24px" : "12px",
              }}
            >
              <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>Durasi Menabung</span>
              <span className={`font-black text-white ${isExport ? "text-4xl" : "text-sm"}`}>{daysSaving} Hari</span>
            </div>
            <div
              className="bg-zinc-900/40 border border-zinc-800/40 text-center"
              style={{
                padding: isExport ? "24px" : "8px",
                borderRadius: isExport ? "24px" : "12px",
              }}
            >
              <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>Rata-rata/Hari</span>
              <span className={`font-black text-emerald-450 ${isExport ? "text-4xl" : "text-sm"}`}>
                {formatCurrency(displayAverage)}
              </span>
            </div>
          </div>
        )}

        {/* Motivational Quotes */}
        <div
          className="bg-zinc-900/30 border border-zinc-800/20 text-center"
          style={{
            padding: isExport ? "32px 48px" : "12px 16px",
            borderRadius: isExport ? "24px" : "12px",
          }}
        >
          <span className={`font-semibold italic text-zinc-400 block leading-relaxed ${textQuoteScale}`}>
            &ldquo;{motivationalQuote}&rdquo;
          </span>
        </div>
      </div>

      {/* 4. Footer Branding */}
      <div className="relative z-10 flex items-center justify-between border-t border-zinc-850" style={{ paddingTop: isExport ? "32px" : "12px", marginTop: isExport ? "32px" : "12px" }}>
        <div className="flex flex-col text-left">
          <span className={`font-bold text-zinc-550 uppercase tracking-widest ${isExport ? "text-lg" : "text-[5px]"}`}>CREATED BY</span>
          <span className={`font-black text-violet-400 ${isExport ? "text-2xl" : "text-[8px]"}`}>@imam_ariadi</span>
        </div>
        <span className={`font-black tracking-widest text-zinc-650 uppercase ${isExport ? "text-xl" : "text-[7px]"}`}>
          BUILT WITH WALLET AI
        </span>
      </div>
    </div>
  )
}
