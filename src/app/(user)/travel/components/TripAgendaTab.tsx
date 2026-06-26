"use client"

import { CalendarRange, MapPin, Trash2 } from "lucide-react"
import { Trip, TravelAgendaItem } from "@/types"

interface TripAgendaTabProps {
  selectedTrip: Trip
  newAgendaItem: {
    day: string
    startTime: string
    endTime: string
    activity: string
    location: string
    notes: string
  }
  onNewAgendaChange: (item: any) => void
  onAddAgenda: () => void
  onDeleteAgenda: (id: string) => void
}

export default function TripAgendaTab({ selectedTrip, newAgendaItem, onNewAgendaChange, onAddAgenda, onDeleteAgenda }: TripAgendaTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <CalendarRange className="w-4.5 h-4.5 text-violet-500" />
            Agenda Perjalanan Harian
          </h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Susun rincian kegiatan per jam untuk kelancaran perjalanan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3 h-fit">
          <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Rencana Agenda</h5>
          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1 space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-400">Hari Ke</label>
                <input
                  type="number"
                  min="1"
                  value={newAgendaItem.day}
                  onChange={(e) => onNewAgendaChange({ ...newAgendaItem, day: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-400">Jam Mulai</label>
                <input
                  type="text"
                  placeholder="08:00"
                  value={newAgendaItem.startTime}
                  onChange={(e) => onNewAgendaChange({ ...newAgendaItem, startTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[9px] font-black uppercase text-zinc-400">Jam Selesai</label>
                <input
                  type="text"
                  placeholder="10:00"
                  value={newAgendaItem.endTime}
                  onChange={(e) => onNewAgendaChange({ ...newAgendaItem, endTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-zinc-400">Aktivitas / Kegiatan</label>
              <input
                type="text"
                placeholder="Tulis nama aktivitas..."
                value={newAgendaItem.activity}
                onChange={(e) => onNewAgendaChange({ ...newAgendaItem, activity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-zinc-400">Lokasi (Opsional)</label>
              <input
                type="text"
                placeholder="Nama tempat atau jalan..."
                value={newAgendaItem.location}
                onChange={(e) => onNewAgendaChange({ ...newAgendaItem, location: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-zinc-400">Catatan Pendukung (Opsional)</label>
              <textarea
                rows={2}
                placeholder="Catatan tambahan..."
                value={newAgendaItem.notes}
                onChange={(e) => onNewAgendaChange({ ...newAgendaItem, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={onAddAgenda}
              className="w-full py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-95"
            >
              Tambah Agenda
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-none">
          {selectedTrip.agenda && selectedTrip.agenda.length > 0 ? (
            Array.from(new Set(selectedTrip.agenda.map(a => a.day)))
              .sort((a, b) => a - b)
              .map(dayNum => {
                const dayItems = (selectedTrip.agenda as TravelAgendaItem[]).filter(a => a.day === dayNum)
                return (
                  <div key={dayNum} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-violet-650 dark:text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
                        Hari Ke-{dayNum}
                      </span>
                    </div>
                    <div className="border-l-2 border-zinc-200 dark:border-zinc-800 pl-4 ml-4 space-y-4">
                      {dayItems.map(item => (
                        <div key={item.id} className="relative group bg-zinc-50 dark:bg-zinc-955 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                          <div className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-violet-500 ring-4 ring-white dark:ring-zinc-900" />
                          
                          <button
                            onClick={() => onDeleteAgenda(item.id)}
                            className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[10px] font-black text-violet-650 dark:text-violet-400">
                              {item.startTime} - {item.endTime}
                            </span>
                            {item.location && (
                              <>
                                <span className="text-zinc-300 dark:text-zinc-700 font-black">•</span>
                                <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-extrabold flex items-center gap-0.5">
                                  <MapPin className="w-3 h-3 text-rose-500" />
                                  {item.location}
                                </span>
                              </>
                            )}
                          </div>

                          <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{item.activity}</h5>
                          {item.notes && (
                            <p className="text-[10.5px] font-medium text-zinc-550 dark:text-zinc-450 mt-1.5 leading-relaxed bg-white dark:bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-200/20">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })
          ) : (
            <div className="text-center py-12 bg-zinc-50 dark:bg-zinc-950/40 rounded-3xl text-zinc-455 border border-dashed border-zinc-205 dark:border-zinc-850 font-bold text-xs flex flex-col items-center justify-center">
              <CalendarRange className="w-10 h-10 text-zinc-400 mb-2.5" />
              Belum ada agenda kegiatan yang dicatat.
              <span className="text-[10px] font-semibold text-zinc-400 mt-1 block">Silakan tambahkan menggunakan form di sebelah kiri.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
