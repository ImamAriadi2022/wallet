"use client"

import { Clock, CheckCircle2, Zap, Flame, Trophy, Sparkles } from "lucide-react"

export interface TaskShareCardProps {
  dateStr: string
  focusMinutes: number
  completedCount: number
  totalCount: number
  score: number
  streak: number
  quote?: string
  imageUrl?: string
  mode: "story" | "feed"
  color?: string
  isExport?: boolean
}

export default function TaskShareCard({
  dateStr,
  focusMinutes,
  completedCount,
  totalCount,
  score,
  streak,
  quote,
  imageUrl,
  mode,
  color = "#8b5cf6",
  isExport = false,
}: TaskShareCardProps) {
  // Sizing definitions depending on preview vs. export
  const cardWidth = isExport ? "1080px" : "100%"
  const cardHeight = isExport ? (mode === "story" ? "1920px" : "1350px") : "100%"

  // Styling scales based on preview vs export
  const textTitleScale = isExport ? (imageUrl ? (mode === "story" ? "text-5xl" : "text-4xl") : "text-6xl") : "text-lg"
  const textSubScale = isExport ? (imageUrl ? (mode === "story" ? "text-2xl" : "text-xl") : "text-3xl") : "text-[10px]"
  const textQuoteScale = isExport ? (imageUrl ? (mode === "story" ? "text-2xl" : "text-xl") : "text-3xl") : "text-[10px]"
  const textBadgeScale = isExport ? (imageUrl ? (mode === "story" ? "text-lg px-3.5 py-1.5 rounded-full" : "text-sm px-2.5 py-1 rounded-full") : "text-2xl px-5 py-2.5 rounded-full") : "text-[8px] px-2 py-0.5 rounded-md"
  const labelScale = isExport ? "text-xl" : "text-[9px]"
  const valScale = isExport ? "text-4xl" : "text-sm"

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden bg-zinc-955 text-white font-sans select-none border border-zinc-800 shadow-2xl"
      style={{
        width: cardWidth,
        height: cardHeight,
        padding: isExport 
          ? (mode === "story" 
              ? (imageUrl ? "48px 48px" : "96px 80px") 
              : (imageUrl ? "32px 40px" : "48px 56px")) 
          : "20px 16px",
        borderRadius: isExport ? "48px" : "24px",
        boxSizing: "border-box"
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

      {/* Confetti Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <svg className="w-full h-full">
          <circle cx={isExport ? "100" : "30"} cy={isExport ? "200" : "50"} r={isExport ? "16" : "5"} fill={color} opacity="0.6" />
          <rect x={isExport ? "900" : "270"} y={isExport ? "300" : "80"} width={isExport ? "24" : "8"} height={isExport ? "24" : "8"} fill="#10b981" transform="rotate(45)" opacity="0.5" />
          <circle cx={isExport ? "850" : "250"} cy={isExport ? "1200" : "400"} r={isExport ? "20" : "6"} fill={color} opacity="0.7" />
        </svg>
      </div>

      {/* 1. Header Area */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/60" style={{ paddingBottom: isExport ? (mode === "story" ? "24px" : "16px") : "12px" }}>
        <div className="flex items-center" style={{ gap: isExport ? "16px" : "8px" }}>
          <div
            className="flex items-center justify-center font-black"
            style={{
              width: isExport ? "48px" : "22px",
              height: isExport ? "48px" : "22px",
              borderRadius: isExport ? "12px" : "6px",
              backgroundColor: `${color}20`,
              color: color,
              border: `1px solid ${color}40`,
              fontSize: isExport ? "22px" : "10px",
            }}
          >
            N
          </div>
          <span className={`font-black tracking-widest text-zinc-350 uppercase ${textSubScale}`}>NEXAI OS</span>
        </div>
        <div className="flex items-center" style={{ gap: isExport ? "8px" : "4px" }}>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" style={{ width: isExport ? "10px" : "6px", height: isExport ? "10px" : "6px" }} />
          <span className={`font-bold uppercase tracking-wider text-zinc-455 ${textSubScale}`}>VERIFIED PRODUCTIVITY</span>
        </div>
      </div>

      {/* 2. Visual Center Content */}
      <div 
        className="relative z-10 flex flex-col items-center text-center flex-1 justify-center" 
        style={{ 
          gap: isExport ? (imageUrl ? (mode === "story" ? "20px" : "12px") : "40px") : "16px", 
          margin: isExport ? (imageUrl ? (mode === "story" ? "12px 0" : "8px 0") : "36px 0") : "12px 0" 
        }}
      >
        {/* Polaroid documentation photo */}
        {imageUrl ? (
          <div
            className="bg-white text-zinc-900 shadow-2xl relative transition-transform hover:scale-[1.02] transform rotate-[-2deg]"
            style={{
              padding: isExport 
                ? (mode === "story" ? "14px 14px 32px 14px" : "10px 10px 24px 10px") 
                : "8px 8px 20px 8px",
              borderRadius: isExport ? "10px" : "6px",
              width: isExport ? (mode === "story" ? "290px" : "210px") : "140px",
              boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div 
              className="overflow-hidden bg-zinc-100 aspect-square"
              style={{
                borderRadius: isExport ? "5px" : "3px",
              }}
            >
              {/* dynamic imageUrl prop - keep as img for external/cdn support */}
              <img 
                src={imageUrl} 
                alt="Productivity Documentation" 
                crossOrigin="anonymous"
                className="w-full h-full object-cover"
              />
            </div>
            <div 
              className="text-center font-serif italic text-zinc-700 font-bold"
              style={{
                marginTop: isExport ? (mode === "story" ? "10px" : "8px") : "8px",
                fontSize: isExport ? (mode === "story" ? "15px" : "12px") : "8.5px",
              }}
            >
              Dokumentasi Perjuangan
            </div>
          </div>
        ) : (
          <div
            className="flex items-center justify-center border shadow-2xl relative w-32 h-32 rounded-3xl"
            style={{
              backgroundColor: `${color}10`,
              color: color,
              borderColor: `${color}30`,
              boxShadow: `0 0 ${isExport ? "80px" : "20px"} ${color}15`,
            }}
          >
            <Trophy className="w-16 h-16 text-violet-505 animate-pulse" />
            <Sparkles className="absolute text-yellow-450 animate-pulse w-8 h-8 -top-3 -left-3" />
          </div>
        )}

        {/* Badge & Title */}
        <div className="space-y-1.5 text-center">
          <span
            className={`font-black tracking-widest uppercase inline-block border bg-violet-500/10 text-violet-400 border-violet-500/20 ${textBadgeScale}`}
          >
            🔥 Daily Focus Record
          </span>
          <h2 className={`font-black tracking-tight text-white leading-tight max-w-xl ${textTitleScale}`} style={{ marginTop: isExport ? "12px" : "6px" }}>
            Fokus &amp; Produktif
          </h2>
          <span className={`font-bold uppercase tracking-wider text-zinc-500 block ${textSubScale}`}>
            {dateStr}
          </span>
        </div>
      </div>

      {/* 3. Metrics & Productivity Summary */}
      <div 
        className="relative z-10 flex flex-col" 
        style={{ 
          gap: isExport ? (imageUrl ? (mode === "story" ? "16px" : "10px") : "24px") : "12px" 
        }}
      >
        {/* Progress Values Box */}
        <div
          className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl grid grid-cols-3 gap-2"
          style={{
            padding: isExport 
              ? (mode === "story" ? "24px 36px" : "16px 28px") 
              : "12px 16px",
            borderRadius: isExport ? "24px" : "16px",
          }}
        >
          <div className="text-center space-y-1">
            <span className={`font-bold uppercase tracking-wider text-zinc-550 flex items-center justify-center gap-1 ${labelScale}`}>
              <Clock className="w-3.5 h-3.5 text-violet-500" /> Waktu Fokus
            </span>
            <span className={`font-black text-white block ${valScale}`}>
              {focusMinutes}m
            </span>
          </div>
          
          <div className="text-center border-x border-zinc-800/80 space-y-1">
            <span className={`font-bold uppercase tracking-wider text-zinc-550 flex items-center justify-center gap-1 ${labelScale}`}>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Tugas Selesai
            </span>
            <span className={`font-black text-white block ${valScale}`}>
              {completedCount}/{totalCount}
            </span>
          </div>

          <div className="text-center space-y-1">
            <span className={`font-bold uppercase tracking-wider text-zinc-550 flex items-center justify-center gap-1 ${labelScale}`}>
              <Zap className="w-3.5 h-3.5 text-amber-500" /> Skor Produktivitas
            </span>
            <span className={`font-black text-amber-400 block ${valScale}`}>
              {score}
            </span>
          </div>
        </div>

        {/* Achievement Statistics (Streak Metrics) */}
        <div
          className="bg-zinc-900/40 border border-zinc-800/40 text-center flex items-center justify-center gap-2"
          style={{
            padding: isExport ? (mode === "story" ? "18px" : "12px") : "8px",
            borderRadius: isExport ? "18px" : "12px",
          }}
        >
          <Flame className="w-6 h-6 text-amber-500 fill-current animate-pulse" />
          <span className={`font-black uppercase tracking-wider text-zinc-300 ${isExport ? "text-xl" : "text-[10px]"}`}>
            Streak Produktivitas: <span className="text-amber-500">{streak} Hari Beruntun!</span>
          </span>
        </div>

        {/* Custom Reflective Quote */}
        {quote && (
          <div
            className="bg-zinc-900/30 border border-zinc-800/20 text-center"
            style={{
              padding: isExport 
                ? (mode === "story" ? "24px 36px" : "16px 24px") 
                : "12px 16px",
              borderRadius: isExport ? "18px" : "12px",
            }}
          >
            <span className={`font-semibold italic text-zinc-400 block leading-relaxed ${textQuoteScale}`}>
              &ldquo;{quote}&rdquo;
            </span>
          </div>
        )}
      </div>

      {/* 4. Footer Branding */}
      <div 
        className="relative z-10 flex items-center justify-between border-t border-zinc-850" 
        style={{ 
          paddingTop: isExport ? (mode === "story" ? "24px" : "16px") : "12px", 
          marginTop: isExport ? (mode === "story" ? "24px" : "16px") : "12px" 
        }}
      >
        <div className="flex flex-col text-left">
          <span className={`font-bold text-zinc-550 uppercase tracking-widest ${isExport ? "text-sm" : "text-[5px]"}`}>CREATED BY</span>
          <span className={`font-black text-violet-400 ${isExport ? "text-lg" : "text-[8px]"}`}>@imam_ariadi</span>
        </div>
        <span className={`font-black tracking-widest text-zinc-650 uppercase ${isExport ? "text-lg" : "text-[7px]"}`}>
          BUILT WITH WALLET AI
        </span>
      </div>
    </div>
  )
}
