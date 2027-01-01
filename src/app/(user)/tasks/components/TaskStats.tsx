"use client"

import { Clock, CheckCircle2, Send, Zap, Flame, Check, Trophy, Play, Pause, Square, RotateCcw } from "lucide-react"

interface TaskStatsProps {
  focusMinutesToday: number
  dailyFocusProgress: number
  completedTasksCount: number
  totalTasksCount: number
  productivityScore: number
  getIndonesianDate: () => string
  setShowShareModal: (v: boolean) => void
  // Timer props
  timerActive: boolean
  timerPaused: boolean
  timerMode: "pomodoro" | "stopwatch"
  timerSeconds: number
  focusDuration: number
  breakDuration: number
  pomodoroCycleMode: "focus" | "break"
  formatTime: (secs: number) => string
  setTimerMode: (m: "pomodoro" | "stopwatch") => void
  setTimerActive: (v: boolean) => void
  setTimerPaused: (v: boolean) => void
  setTimerSeconds: (v: number) => void
  setFocusDuration: (v: number) => void
  setBreakDuration: (v: number) => void
  setPomodoroCycleMode: (m: "focus" | "break") => void
  handleQuickLogFocus: (mins: number) => void
  handleStopwatchFinish: () => void
  focusTarget: number
  onFocusTargetChange: (v: number) => void
  activities?: any[]
  onResetFocusTime: () => void
}

export default function TaskStats(props: TaskStatsProps) {
  const {
    focusMinutesToday, dailyFocusProgress, completedTasksCount, totalTasksCount,
    productivityScore, getIndonesianDate, setShowShareModal,
    timerActive, timerPaused, timerMode, timerSeconds, focusDuration, breakDuration,
    pomodoroCycleMode, formatTime, setTimerMode, setTimerActive, setTimerPaused,
    setTimerSeconds, setFocusDuration, setBreakDuration, setPomodoroCycleMode,
    handleQuickLogFocus, handleStopwatchFinish,
    focusTarget, onFocusTargetChange, activities, onResetFocusTime
  } = props

  const getCurrentMonthDays = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const todayStr = now.toISOString().split("T")[0]
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    // first day of month (0=Sun,1=Mon,...)
    let startDay = new Date(year, month, 1).getDay()
    // adjust to Mon-first grid
    startDay = startDay === 0 ? 6 : startDay - 1

    const activeDatesSet = new Set<string>();
    (activities || []).forEach((act) => {
      if (act.timestamp) activeDatesSet.add(act.timestamp.split("T")[0])
    })

    const cells: { dateNum: number | null; dateStr: string | null; isToday: boolean; active: boolean }[] = []
    // leading empty cells
    for (let i = 0; i < startDay; i++) {
      cells.push({ dateNum: null, dateStr: null, isToday: false, active: false })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0")
      const dd = String(d).padStart(2, "0")
      const dateStr = `${year}-${mm}-${dd}`
      cells.push({
        dateNum: d,
        dateStr,
        isToday: dateStr === todayStr,
        active: activeDatesSet.has(dateStr)
      })
    }
    return { cells, monthLabel: now.toLocaleString("id-ID", { month: "long", year: "numeric" }) }
  }

  const { cells: monthCells, monthLabel } = getCurrentMonthDays()

  const calculateStreak = () => {
    // Build set of all dates with any activity from the DB
    const activeDates = new Set<string>()
    ;(activities || []).forEach((act) => {
      if (act.timestamp) {
        // handle both ISO "2026-06-30T..." and space-separated "2026-06-30 ..."
        activeDates.add(act.timestamp.split("T")[0].split(" ")[0])
      }
    })

    // Walk backwards from today collecting consecutive active dates
    const streakDates = new Set<string>()
    let streak = 0
    const checkDate = new Date()
    const todayStr = checkDate.toISOString().split("T")[0]

    // Decide start: if today is active start from today, else start from yesterday
    if (activeDates.has(todayStr)) {
      // count forward from today
      const cursor = new Date()
      while (true) {
        const ds = cursor.toISOString().split("T")[0]
        if (activeDates.has(ds)) {
          streakDates.add(ds)
          streak++
          cursor.setDate(cursor.getDate() - 1)
        } else break
      }
    } else {
      // start from yesterday
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yd = yesterday.toISOString().split("T")[0]
      if (activeDates.has(yd)) {
        const cursor = new Date(yesterday)
        while (true) {
          const ds = cursor.toISOString().split("T")[0]
          if (activeDates.has(ds)) {
            streakDates.add(ds)
            streak++
            cursor.setDate(cursor.getDate() - 1)
          } else break
        }
      }
    }

    return { streak, streakDates }
  }

  const { streak: activeStreak, streakDates } = calculateStreak()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* 1. LIVE FOCUS TIMER */}
      <div className="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] rounded-[18px] p-5 relative overflow-hidden shadow-[var(--shadow-card)] flex flex-col justify-between">
        <div className="relative z-10 flex items-center justify-between">
          <span className="text-[11px] font-medium bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border)] px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
            Sesi Fokus Aktif
          </span>

          <div className="flex bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[8px] p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => {
                if (timerActive) return
                setTimerMode("pomodoro")
                setTimerSeconds(focusDuration * 60)
              }}
              className={`px-2 py-0.5 rounded-[6px] cursor-pointer transition-colors ${
                timerMode === "pomodoro"
                  ? "bg-[var(--accent)] text-[var(--primary-foreground)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Pomodoro
            </button>
            <button
              type="button"
              onClick={() => {
                if (timerActive) return
                setTimerMode("stopwatch")
                setTimerSeconds(0)
              }}
              className={`px-2 py-0.5 rounded-[6px] cursor-pointer transition-colors ${
                timerMode === "stopwatch"
                  ? "bg-[var(--accent)] text-[var(--primary-foreground)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Stopwatch
            </button>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center py-4">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="var(--border)" strokeWidth="6" fill="transparent" />
              <circle
                cx="50" cy="50" r="45"
                stroke={pomodoroCycleMode === "break" && timerMode === "pomodoro" ? "var(--success)" : "var(--accent)"}
                strokeWidth="6" fill="transparent"
                strokeDasharray={2 * Math.PI * 45}
                strokeDashoffset={
                  timerMode === "pomodoro"
                    ? (2 * Math.PI * 45) - (timerSeconds / (pomodoroCycleMode === "focus" ? focusDuration * 60 : breakDuration * 60)) * (2 * Math.PI * 45)
                    : (2 * Math.PI * 45) - (Math.min(3600, timerSeconds) / 3600) * (2 * Math.PI * 45)
                }
                strokeLinecap="round"
                style={{
                  transition: "stroke-dashoffset 1s linear"
                }}
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                {formatTime(timerSeconds)}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)] mt-0.5">
                {timerActive
                  ? (timerPaused ? "DIJEDA" : (pomodoroCycleMode === "break" ? "ISTIRAHAT" : "FOKUS..."))
                  : "STANDBY"}
              </span>
            </div>
          </div>

          {timerMode === "pomodoro" && !timerActive && (
            <div className="flex items-center gap-3 mt-3 bg-[var(--surface-secondary)] p-2.5 rounded-[12px] border border-[var(--border)] text-[10px] text-[var(--text-secondary)] w-full relative z-20">
              <div className="flex-1 flex flex-col gap-1.5">
                <span className="font-medium text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] text-left">Fokus (Min)</span>
                <input
                  type="number" min="1" max="180"
                  value={focusDuration}
                  onChange={(e) => {
                    const val = Math.max(1, parseInt(e.target.value, 10) || 25)
                    setFocusDuration(val)
                    setTimerSeconds(val * 60)
                    if (typeof window !== "undefined") {
                      localStorage.setItem("pomodoro_focus_duration", val.toString())
                    }
                  }}
                  className="bg-[var(--input-background)] border border-[var(--border)] rounded-[8px] px-2 py-1.5 text-[var(--text-primary)] tabular-nums text-center focus:outline-none focus:border-[var(--accent)] w-full font-medium"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1.5">
                <span className="font-medium text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] text-left">Break (Min)</span>
                <input
                  type="number" min="1" max="60"
                  value={breakDuration}
                  onChange={(e) => {
                    const val = Math.max(1, parseInt(e.target.value, 10) || 5)
                    setBreakDuration(val)
                    if (typeof window !== "undefined") {
                      localStorage.setItem("pomodoro_break_duration", val.toString())
                    }
                  }}
                  className="bg-[var(--input-background)] border border-[var(--border)] rounded-[8px] px-2 py-1.5 text-[var(--text-primary)] tabular-nums text-center focus:outline-none focus:border-[var(--accent)] w-full font-medium"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-4 relative z-10">
            {!timerActive ? (
              <button
                type="button"
                onClick={() => { setTimerActive(true); setTimerPaused(false) }}
                className="nx-button-primary px-4 py-2 text-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Mulai Sesi
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setTimerPaused(!timerPaused)}
                  className="nx-button-secondary px-3 py-2 text-xs"
                >
                  {timerPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                  <span>{timerPaused ? "Lanjutkan" : "Jeda"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (timerMode === "stopwatch") {
                      handleStopwatchFinish()
                    } else {
                      setTimerActive(false)
                      setTimerPaused(false)
                      setPomodoroCycleMode("focus")
                      setTimerSeconds(focusDuration * 60)
                    }
                  }}
                  className="bg-[var(--surface-secondary)] hover:opacity-90 text-[var(--danger)] border border-[var(--border)] rounded-[8px] px-3 py-2 text-xs font-medium transition-opacity flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>{timerMode === "stopwatch" ? "Selesai" : "Batal"}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="relative z-10 border-t border-[var(--border)] pt-3 mt-1 flex flex-col gap-1.5">
          <span className="text-[10px] font-medium text-[var(--text-tertiary)] uppercase tracking-wider block text-center">Log Waktu Produktif Manual</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[15, 30, 60].map((m) => (
              <button
                key={m} type="button"
                onClick={() => handleQuickLogFocus(m)}
                className="bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[8px] py-1.5 text-[11px] font-medium border border-[var(--border)] cursor-pointer transition-colors tabular-nums"
              >
                +{m}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. TODAY'S PRODUCTIVITY METRICS */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-550 uppercase tracking-wider">Capaian Hari Ini</span>
            <span className="text-[8px] text-zinc-450 dark:text-zinc-500 font-bold mt-0.5">{getIndonesianDate()}</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Skor: {productivityScore}/100</span>
          </div>
        </div>

        <div className="py-3.5 space-y-4">
          <div className="space-y-1.5 text-left">
            <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-violet-500" />
                Waktu Fokus Produktif
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-zinc-800 dark:text-white">{focusMinutesToday} /</span>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={focusTarget}
                  onChange={(e) => {
                    const val = Math.max(1, parseInt(e.target.value, 10) || 240)
                    onFocusTargetChange(val)
                  }}
                  className="w-12 px-1 py-0.5 rounded bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-white text-center font-mono font-bold text-[10px] focus:outline-none focus:border-violet-500"
                />
                <span className="text-[9px] text-zinc-450 dark:text-zinc-550 font-bold">Min</span>
                <button
                  type="button"
                  title="Reset waktu fokus hari ini ke 0"
                  onClick={() => {
                    if (window.confirm("Reset waktu fokus hari ini ke 0 menit? Aktivitas yang sudah ada tidak akan dihapus, hanya penghitung akan di-reset.")) {
                      onResetFocusTime()
                    }
                  }}
                  className="ml-0.5 flex items-center justify-center w-5 h-5 rounded-md bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-955 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-violet-550 to-indigo-650 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_#8b5cf630]"
                style={{ width: `${dailyFocusProgress}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-505" />
                Penyelesaian Tugas
              </span>
              <span className="font-extrabold text-zinc-800 dark:text-white">
                {completedTasksCount} / {totalTasksCount} Selesai
              </span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-955 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="w-full flex items-center justify-center gap-2 nx-btn-primary-solid text-primary-foreground py-2.5 rounded-xl text-[10px] font-black active:scale-95 transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Bagikan Sesi Produktif Hari Ini</span>
          </button>
        </div>
      </div>

      {/* 3. MONTHLY CONSISTENCY */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
          <div>
            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-550 uppercase tracking-wider">Konsistensi Bulanan</span>
            <span className="block text-[8px] text-zinc-400 dark:text-zinc-600 mt-0.5 capitalize">{monthLabel}</span>
          </div>
          <span className="text-[9px] font-black text-amber-605 dark:text-amber-405 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md flex items-center gap-0.5">
            <Flame className="w-3.5 h-3.5 fill-current animate-pulse text-amber-500" />
            <span>{activeStreak} Hari Beruntun</span>
          </span>
        </div>

        {/* Day-of-week headers */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map((d) => (
            <span key={d} className="text-[7px] font-black uppercase text-zinc-400 dark:text-zinc-600">{d}</span>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {monthCells.map((cell, idx) => (
            <div key={idx} className="flex items-center justify-center">
              {cell.dateNum === null ? (
                <div className="w-6 h-6" />
              ) : (() => {
                const isStreak = cell.dateStr ? streakDates.has(cell.dateStr) : false
                return (
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold transition-all ${
                      isStreak
                        ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-400/40"
                        : cell.active
                        ? "bg-gradient-to-br from-violet-600 to-indigo-650 text-white shadow-sm shadow-violet-500/30"
                        : cell.isToday
                        ? "border-2 border-violet-500 text-violet-500 dark:text-violet-400 animate-pulse"
                        : "text-zinc-400 dark:text-zinc-600"
                    }`}
                  >
                    {isStreak ? (
                      <span className="text-[10px] leading-none">🔥</span>
                    ) : cell.active ? (
                      <Check className="w-3 h-3 stroke-[3]" />
                    ) : (
                      <span className="text-[8px]">{cell.dateNum}</span>
                    )}
                  </div>
                )
              })()}
            </div>
          ))}
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 flex items-center gap-2.5 text-left mt-auto">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-[9px] font-semibold text-zinc-550 dark:text-zinc-400 leading-relaxed">
            <span className="font-extrabold text-zinc-800 dark:text-white block">Tingkatkan Streak Anda</span>
            Selesaikan minimal 1 tugas atau log 15 menit fokus untuk mempertahankan api streak harian Anda!
          </div>
        </div>
      </div>

    </div>
  )
}
