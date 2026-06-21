"use client"

import React, { useState } from "react"
import { useTheme } from "@/context/ThemeContext"
import { 
  Sparkles, Shield, User, Lock, Mail, Server, Cpu, Database, 
  Activity, Settings, Eye, HelpCircle, Check, AlertCircle, 
  Trash2, Plus, Terminal, RefreshCw, Moon, Sun, Monitor
} from "lucide-react"

export default function DesignSystemPage() {
  const { theme, setTheme } = useTheme()
  const [showModal, setShowModal] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [progressVal, setProgressVal] = useState(65)

  return (
    <div className="min-h-screen p-8 bg-background text-foreground space-y-12">
      
      {/* Page Header */}
      <header className="border-b border-border pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary" />
            NEXAI OS Design System
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Environment QA & Dokumentasi Interaktif Komponen Antarmuka.
          </p>
        </div>

        {/* Theme Controller in QA */}
        <div className="flex items-center gap-2 p-1.5 bg-surface-elevated border border-border rounded-2xl">
          {[
            { id: "light" as const, label: "Light", icon: Sun },
            { id: "dark" as const, label: "Dark", icon: Moon },
            { id: "system" as const, label: "System", icon: Monitor },
          ].map((t) => {
            const Icon = t.icon
            const active = theme === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active 
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>
      </header>

      {/* Grid Layout of Components */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SECTION 1: BUTTONS */}
        <section className="space-y-4">
          <h2 className="text-lg font-black border-b border-border pb-2">Buttons</h2>
          <div className="flex flex-wrap gap-4">
            <button className="nx-button-primary">Primary Button</button>
            <button className="nx-button-primary" disabled>Disabled Primary</button>
            <button className="nx-button-secondary">Secondary Button</button>
            <button className="nx-button-danger">Danger Button</button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Gunakan class <code>.nx-button-primary</code>, <code>.nx-button-secondary</code>, atau <code>.nx-button-danger</code>.
          </p>
        </section>

        {/* SECTION 2: CARDS */}
        <section className="space-y-4">
          <h2 className="text-lg font-black border-b border-border pb-2">Cards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="nx-card">
              <h3 className="font-bold text-sm">Standard Card (.nx-card)</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Card statis untuk menampilkan data, formulir, atau konten pasif.
              </p>
            </div>
            <div className="nx-card-hover">
              <h3 className="font-bold text-sm">Hover Card (.nx-card-hover)</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Card interaktif dengan efek transisi melayang untuk navigasi atau link.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3: FORM CONTROLS */}
        <section className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-black border-b border-border pb-2">Form & Input System</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Text Input</label>
              <input type="text" className="nx-input" placeholder="Masukkan teks..." />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Option</label>
              <select className="nx-select">
                <option value="1">Pilihan Pertama</option>
                <option value="2">Pilihan Kedua</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Date Picker</label>
              <input type="date" className="nx-input" />
            </div>

            <div className="space-y-2 md:col-span-3">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Textarea</label>
              <textarea className="nx-textarea" rows={3} placeholder="Tulis catatan lengkap di sini..." />
            </div>

            <div className="flex flex-wrap gap-6 md:col-span-3">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-xs select-none">
                <input type="checkbox" className="w-4 h-4 accent-primary rounded cursor-pointer" defaultChecked />
                <span>Checkbox</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-xs select-none">
                <input type="radio" name="qa-radio" className="w-4 h-4 accent-primary cursor-pointer" defaultChecked />
                <span>Radio 1</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-xs select-none">
                <input type="radio" name="qa-radio" className="w-4 h-4 accent-primary cursor-pointer" />
                <span>Radio 2</span>
              </label>
            </div>
          </div>
        </section>

        {/* SECTION 4: MODALS & DROPDOWNS */}
        <section className="space-y-4">
          <h2 className="text-lg font-black border-b border-border pb-2">Modals & Popovers</h2>
          <div className="flex gap-4">
            <button onClick={() => setShowModal(true)} className="nx-button-primary">Buka Modal</button>
            
            <div className="relative">
              <button onClick={() => setShowDropdown(!showDropdown)} className="nx-button-secondary">
                Menu Dropdown
              </button>
              {showDropdown && (
                <div className="absolute left-0 mt-2 nx-dropdown">
                  <button className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold hover:bg-surface-elevated transition-colors flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> Profil Saya
                  </button>
                  <button className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold hover:bg-surface-elevated transition-colors flex items-center gap-2">
                    <Settings className="w-3.5 h-3.5" /> Pengaturan
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Modal overlay demo */}
          {showModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="nx-modal">
                <h3 className="text-md font-black">NEXAI Design System Modal</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Ini adalah struktur modal terpusat menggunakan kelas <code>.nx-modal</code>. Seluruh modal di platform NEXAI OS menggunakan kerangka ini.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => setShowModal(false)} className="nx-button-secondary">Tutup</button>
                  <button className="nx-button-primary">Simpan</button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 5: BADGES & PROGRESS & ALERTS */}
        <section className="space-y-4">
          <h2 className="text-lg font-black border-b border-border pb-2">Indicators</h2>
          
          <div className="space-y-4">
            {/* Badges */}
            <div className="flex gap-2">
              <span className="nx-badge">Status</span>
              <span className="nx-badge text-primary border-primary/20 bg-primary/5">Premium</span>
              <span className="nx-badge text-success border-success/20 bg-success/5">Active</span>
            </div>

            {/* Alert */}
            <div className="nx-alert">
              <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold">Catatan Privasi Sistem</h4>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                  Semua data keuangan dienkripsi lokal secara end-to-end sebelum disimpan dalam platform ini.
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span>Progress Task Target</span>
                <span>{progressVal}%</span>
              </div>
              <div className="nx-progress">
                <div className="nx-progress-bar" style={{ width: `${progressVal}%` }} />
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={progressVal} 
                onChange={(e) => setProgressVal(Number(e.target.value))} 
                className="w-full cursor-pointer accent-primary mt-1"
              />
            </div>
          </div>
        </section>

        {/* SECTION 6: TABLES */}
        <section className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-black border-b border-border pb-2">Tables</h2>
          <div className="nx-card p-0 overflow-hidden">
            <table className="nx-table">
              <thead>
                <tr>
                  <th>Modul</th>
                  <th>Kapasitas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-bold">NEXAI-Auth-DB</td>
                  <td className="font-mono">1.2 TB</td>
                  <td><span className="nx-badge text-success border-success/20 bg-success/5">Operasional</span></td>
                </tr>
                <tr>
                  <td className="font-bold">NEXAI-GPU-02</td>
                  <td className="font-mono">82% CPU</td>
                  <td><span className="nx-badge text-primary border-primary/20 bg-primary/5">Aktif</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  )
}
