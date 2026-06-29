"use client"
import React from "react"
import { ToggleLeft, ToggleRight, Sparkles, RefreshCw, Activity } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

export default function AdminSystemHealth() {
  const { productConfig, saveProductConfig } = useApp()
  const [activeTab, setActiveTab] = React.useState<"toggles" | "ai">("toggles")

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

  const handleSaveApiSettings = async () => {
    const ok = await saveProductConfig({
      aiGeminiEndpoint: geminiEndpoint,
      aiGeminiKey: geminiKey,
      aiDeepseekEndpoint: deepseekEndpoint,
      aiDeepseekKey: deepseekKey,
      aiGrokEndpoint: grokEndpoint,
      aiGrokKey: grokKey,
    })
    alert(ok ? "AI Engine API configurations successfully updated and saved." : "Failed to save AI Engine API configurations.")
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
          className={cn("flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold transition-all", radius.button,
            state.result === "success" ? cn("bg-emerald-500/10", colors.success.text) :
            state.result === "error" ? cn("bg-red-500/10", colors.danger.text) :
            cn("bg-zinc-800 hover:bg-zinc-700", "text-zinc-300"),
          "disabled:opacity-50")}
        >
          {state.loading ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Activity className="w-3 h-3" />
          )}
          {state.loading ? "Menguji..." : "Test Koneksi"}
        </button>
        {state.message && (
          <span className={cn("text-[10px] font-semibold", state.result === "success" ? colors.success.text : state.result === "error" ? colors.danger.text : colors.text.muted)}>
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

      <div className={cn("p-2 flex items-center gap-2", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <button
          onClick={() => setActiveTab("toggles")}
          className={cn("flex-1 px-4 py-3 text-xs font-black uppercase tracking-wider transition-all", radius.dialog,
            activeTab === "toggles" ? cn(colors.success.bg, colors.text.inverse) : cn(colors.background.secondary, colors.text.muted)
          )}
        >
          System Toggles
        </button>
        <button
          onClick={() => setActiveTab("ai")}
          className={cn("flex-1 px-4 py-3 text-xs font-black uppercase tracking-wider transition-all", radius.dialog,
            activeTab === "ai" ? cn(colors.success.bg, colors.text.inverse) : cn(colors.background.secondary, colors.text.muted)
          )}
        >
          AI Engine API
        </button>
      </div>

      {activeTab === "toggles" && (
        <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
          <h3 className={cn("text-xs font-black uppercase tracking-wider", colors.text.inverse)}>System Toggles</h3>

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
                  <h4 className={cn("text-xs font-black", colors.text.inverse)}>{item.name}</h4>
                  <p className={cn("text-[10px] font-semibold", colors.text.secondary)}>{item.desc}</p>
                </div>

                <button
                  onClick={() => saveProductConfig({ [item.key]: !productConfig[item.key] } as Partial<typeof productConfig>)}
                  className={cn("outline-none font-bold", colors.text.muted, "hover:text-white transition-colors")}
                >
                  {productConfig[item.key] ? (
                    <ToggleRight className={cn("w-9 h-9", colors.success.text)} />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-zinc-800" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "ai" && (
        <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
          <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
            <Sparkles className={cn("w-4 h-4", "text-purple-400")} />
            AI Engine API Configuration
          </h3>

        <div className={cn("space-y-6 divide-y", "divide-zinc-800")}>
          <div className="space-y-4">
            <span className={cn("text-[10px] font-black uppercase px-2 py-0.5", "bg-emerald-500/10", colors.success.text, radius.badge)}>Gemini AI Engine</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Endpoint</label>
                <input
                  type="text"
                  value={geminiEndpoint}
                  onChange={(e) => setGeminiEndpoint(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none font-mono", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
                />
              </div>
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Key</label>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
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
            <span className={cn("text-[10px] font-black uppercase px-2 py-0.5", "bg-blue-500/10", colors.info.text, radius.badge)}>Deepseek AI Engine</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Endpoint</label>
                <input
                  type="text"
                  value={deepseekEndpoint}
                  onChange={(e) => setDeepseekEndpoint(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none font-mono", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
                />
              </div>
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Key</label>
                <input
                  type="password"
                  value={deepseekKey}
                  onChange={(e) => setDeepseekKey(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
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
            <span className={cn("text-[10px] font-black uppercase px-2 py-0.5", "bg-orange-500/10", "text-orange-400", radius.badge)}>Grok AI Engine (xAI)</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Endpoint</label>
                <input
                  type="text"
                  value={grokEndpoint}
                  onChange={(e) => setGrokEndpoint(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none font-mono", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
                />
              </div>
              <div className="space-y-2">
                <label className={cn("text-[10px] font-black block uppercase tracking-wider", colors.text.inverse)}>API Key</label>
                <input
                  type="password"
                  value={grokKey}
                  onChange={(e) => setGrokKey(e.target.value)}
                  className={cn("w-full px-4 py-3 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.dialog, colors.text.inverse, colors.border.focus)}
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
              className={cn("text-xs px-6 py-3 transition-all active:scale-95", colors.success.bg, colors.success.hover, colors.text.inverse, "font-extrabold", radius.dialog, shadows.md)}
            >
              Save AI Engines API Settings
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
