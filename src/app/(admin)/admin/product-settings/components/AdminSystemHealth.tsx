"use client"
import React from "react"
import { ToggleLeft, ToggleRight, Sparkles, RefreshCw, Activity } from "lucide-react"
import { useApp } from "@/context/AppContext"
import AdminHeader from "../../components/AdminHeader"

export default function AdminSystemHealth() {
  const { productConfig, updateProductConfig } = useApp()

  const [geminiEndpoint, setGeminiEndpoint] = React.useState("")
  const [geminiKey, setGeminiKey] = React.useState("")
  const [deepseekEndpoint, setDeepseekEndpoint] = React.useState("")
  const [deepseekKey, setDeepseekKey] = React.useState("")
  const [grokEndpoint, setGrokEndpoint] = React.useState("")
  const [grokKey, setGrokKey] = React.useState("")

  React.useEffect(() => {
    if (productConfig) {
      setGeminiEndpoint(productConfig.aiGeminiEndpoint || "")
      setGeminiKey(productConfig.aiGeminiKey || "")
      setDeepseekEndpoint(productConfig.aiDeepseekEndpoint || "")
      setDeepseekKey(productConfig.aiDeepseekKey || "")
      setGrokEndpoint(productConfig.aiGrokEndpoint || "")
      setGrokKey(productConfig.aiGrokKey || "")
    }
  }, [productConfig])

  const handleSaveApiSettings = () => {
    updateProductConfig({
      aiGeminiEndpoint: geminiEndpoint,
      aiGeminiKey: geminiKey,
      aiDeepseekEndpoint: deepseekEndpoint,
      aiDeepseekKey: deepseekKey,
      aiGrokEndpoint: grokEndpoint,
      aiGrokKey: grokKey,
    })
    alert("AI Engine API configurations for Gemini, Deepseek, and Grok successfully updated and logged.")
  }

  type TestStatus = { loading: boolean; result: "idle" | "success" | "error"; message: string; time?: string }
  const [apiTests, setApiTests] = React.useState<Record<string, TestStatus>>({})

  const getInitialTest = (): TestStatus => ({ loading: false, result: "idle", message: "" })

  const runApiTest = async (name: string, testFn: () => Promise<{ ok: boolean; data?: unknown; error?: string }>) => {
    setApiTests((prev) => ({ ...prev, [name]: { loading: true, result: "idle", message: "Menguji koneksi..." } }))
    const startTime = performance.now()
    try {
      const res = await testFn()
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
      if (res.ok) {
        setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "success", message: `Terhubung (${elapsed}s)`, time: elapsed } }))
      } else {
        setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "error", message: res.error || "Gagal terhubung", time: elapsed } }))
      }
    } catch {
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
      setApiTests((prev) => ({ ...prev, [name]: { loading: false, result: "error", message: `Error (${elapsed}s)`, time: elapsed } }))
    }
  }

  const testApiButton = (name: string, testFn: () => Promise<{ ok: boolean; error?: string }>) => {
    const state = apiTests[name] || getInitialTest()
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => runApiTest(name, testFn)}
          disabled={state.loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
            state.result === "success" ? "bg-emerald-500/10 text-emerald-400" :
            state.result === "error" ? "bg-red-500/10 text-red-400" :
            "bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
          } disabled:opacity-50`}
        >
          {state.loading ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Activity className="w-3 h-3" />
          )}
          {state.loading ? "Menguji..." : "Test Koneksi"}
        </button>
        {state.message && (
          <span className={`text-[10px] font-semibold ${state.result === "success" ? "text-emerald-400" : state.result === "error" ? "text-red-400" : "text-zinc-500"}`}>
            {state.message}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Product Configuration"
        description="Mengonfigurasi parameters dan mode operasional global platform NEXAI OS."
      />

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">System Toggles</h3>

        <div className="divide-y divide-zinc-800">
          {[
            { key: "maintenanceMode" as const, name: "System Maintenance Mode", desc: "Membatasi akses area kerja pengguna (user workspace) untuk rilis pemeliharaan." },
            { key: "registrationEnabled" as const, name: "Allow New User Registration", desc: "Membuka atau menutup gerbang pendaftaran akun baru platform." },
            { key: "billingEnabled" as const, name: "Enable Monetization Billing System", desc: "Mengaktifkan menu pemilihan paket berbayar dan gate checkout." },
            { key: "aiEnabled" as const, name: "Activate AI Inference Engines", desc: "Menyalakan komputasi inference model AI (Gemini/Claude) global." },
            { key: "publicSharingEnabled" as const, name: "Allow Public Content Sharing", desc: "Mengaktifkan pemicu share link publik untuk goals/trips." },
            { key: "teamsEnabled" as const, name: "Enable Teams Workspaces", desc: "Mengizinkan kolaborasi dan workspace tim." },
            { key: "travelEnabled" as const, name: "Enable Travel Planning Module", desc: "Mengaktifkan fitur modul perjalanan." },
            { key: "goalsEnabled" as const, name: "Enable Goals OS Module", desc: "Mengaktifkan fitur modul pencapaian hidup." },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-white">{item.name}</h4>
                <p className="text-[10px] text-zinc-400 font-semibold">{item.desc}</p>
              </div>

              <button
                onClick={() => updateProductConfig({ [item.key]: !productConfig[item.key] })}
                className="text-zinc-500 hover:text-white transition-colors outline-none font-bold"
              >
                {productConfig[item.key] ? (
                  <ToggleRight className="w-9 h-9 text-emerald-400" />
                ) : (
                  <ToggleLeft className="w-9 h-9 text-zinc-800" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          AI Engine API Configuration
        </h3>

        <div className="space-y-6 divide-y divide-zinc-800">
          <div className="space-y-4">
            <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Gemini AI Engine</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                <input
                  type="text"
                  value={geminiEndpoint}
                  onChange={(e) => setGeminiEndpoint(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              {testApiButton("gemini", async () => {
                if (!geminiKey) return { ok: false, error: "API key kosong" }
                const url = `${geminiEndpoint}:generateContent?key=${geminiKey}`
                const res = await fetch(url, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ contents: [{ parts: [{ text: "Hi" }] }] }),
                })
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                return { ok: true }
              })}
            </div>
          </div>

          <div className="space-y-4 pt-6">
            <span className="text-[10px] font-black uppercase text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">Deepseek AI Engine</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                <input
                  type="text"
                  value={deepseekEndpoint}
                  onChange={(e) => setDeepseekEndpoint(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                <input
                  type="password"
                  value={deepseekKey}
                  onChange={(e) => setDeepseekKey(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              {testApiButton("deepseek", async () => {
                if (!deepseekKey) return { ok: false, error: "API key kosong" }
                const res = await fetch(deepseekEndpoint, {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${deepseekKey}` },
                  body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: "Hi" }], max_tokens: 5 }),
                })
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                return { ok: true }
              })}
            </div>
          </div>

          <div className="space-y-4 pt-6">
            <span className="text-[10px] font-black uppercase text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">Grok AI Engine (xAI)</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Endpoint</label>
                <input
                  type="text"
                  value={grokEndpoint}
                  onChange={(e) => setGrokEndpoint(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-white block uppercase tracking-wider text-[10px]">API Key</label>
                <input
                  type="password"
                  value={grokKey}
                  onChange={(e) => setGrokKey(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              {testApiButton("grok", async () => {
                if (!grokKey) return { ok: false, error: "API key kosong" }
                const res = await fetch(grokEndpoint, {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${grokKey}` },
                  body: JSON.stringify({ model: "grok-1", messages: [{ role: "user", content: "Hi" }], max_tokens: 5 }),
                })
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                return { ok: true }
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={handleSaveApiSettings}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-6 py-3 rounded-2xl transition-all shadow-md active:scale-95"
          >
            Save AI Engines API Settings
          </button>
        </div>
      </div>
    </div>
  )
}
