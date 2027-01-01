"use client"
import React from "react"
import { Activity, DollarSign, TrendingUp, Sparkles, RefreshCw, Plus, Trash2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"
import type { ApiIntegrationItem } from "@/types"

type TestStatus = { loading: boolean; result: "idle" | "success" | "error"; message: string; time?: string }

const EMPTY_ITEM = (slot = ""): ApiIntegrationItem => ({
  id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  slot,
  provider: "",
  name: "",
  apiKey: "",
  endpoint: "",
  isActive: true,
})

export default function AdminApiTest() {
  const { apiIntegrations, saveApiIntegrations } = useApp()
  const [apiTests, setApiTests] = React.useState<Record<string, TestStatus>>({})
  const [isSaving, setIsSaving] = React.useState(false)
  const [form, setForm] = React.useState<ApiIntegrationItem[]>([])

  React.useEffect(() => {
    setForm(
      apiIntegrations.length > 0
        ? apiIntegrations
        : [
            { ...EMPTY_ITEM("crypto"), name: "Crypto Prices", provider: "CoinGecko", slot: "crypto" },
            { ...EMPTY_ITEM("exchange_rate"), name: "Currency Exchange", provider: "ExchangeRate API", slot: "exchange_rate" },
            { ...EMPTY_ITEM("stocks"), name: "US Stock Prices", provider: "Finnhub", slot: "stocks" },
            { ...EMPTY_ITEM("metals"), name: "Gold Prices", provider: "Metals API", slot: "metals" },
          ]
    )
  }, [apiIntegrations])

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
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold transition-all",
            radius.button,
            state.result === "success"
              ? cn("bg-emerald-500/10", colors.success.text)
              : state.result === "error"
                ? cn("bg-red-500/10", colors.danger.text)
                : cn("bg-zinc-800 hover:bg-zinc-700", "text-zinc-300"),
            "disabled:opacity-50",
          )}
        >
          {state.loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Activity className="w-3 h-3" />}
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

  const updateItem = (id: string, patch: Partial<ApiIntegrationItem>) => {
    setForm((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addCustomIntegration = () => {
    setForm((prev) => [...prev, EMPTY_ITEM(`custom_${prev.length + 1}`)])
  }

  const removeIntegration = (id: string) => {
    setForm((prev) => prev.filter((item) => item.id !== id))
  }

  const saveIntegrations = async () => {
    setIsSaving(true)
    try {
      const cleaned = form
        .map((item) => ({
          ...item,
          slot: item.slot.trim(),
          provider: item.provider.trim(),
          name: item.name.trim(),
          apiKey: item.apiKey.trim(),
          endpoint: item.endpoint.trim(),
        }))
        .filter((item) => item.slot && item.provider && item.name)

      const ok = await saveApiIntegrations(cleaned)
      alert(ok ? "API integrations berhasil disimpan ke database." : "Gagal menyimpan API integrations.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="API Integration Managements"
        description="Kelola provider, endpoint, dan API key secara dinamis dari database."
      />

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className={cn("text-[10px] leading-relaxed max-w-2xl", colors.text.muted)}>
          Setiap slot integrasi bisa diganti provider-nya, jadi Anda bisa pindah dari satu vendor ke vendor lain tanpa mengubah komponen user satu per satu.
        </p>
        <button
          onClick={addCustomIntegration}
          className={cn("inline-flex items-center gap-2 text-xs px-4 py-2 transition-all", colors.surface.hover, colors.text.primary, "font-extrabold", radius.dialog, shadows.sm)}
        >
          <Plus className="w-4 h-4" />
          Add Provider
        </button>
      </div>

      <div className="space-y-4">
        {form.map((item) => {
          const testKey = item.id
          return (
            <div key={item.id} className={cn("p-5 space-y-4", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 flex items-center justify-center shrink-0", "bg-emerald-500/10", colors.success.text, radius.button)}>
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className={cn("text-sm font-bold", colors.text.inverse)}>{item.name || "Unnamed Integration"}</h3>
                      <p className={cn("text-[9px] uppercase tracking-wider font-bold", colors.text.muted)}>Slot: {item.slot || "custom"}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>
                    <input
                      type="checkbox"
                      checked={item.isActive}
                      onChange={(e) => updateItem(item.id, { isActive: e.target.checked })}
                      className="mr-2 align-middle"
                    />
                    Active
                  </label>
                  <button
                    onClick={() => removeIntegration(item.id)}
                    className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold", colors.danger.text, "bg-red-500/10", radius.button)}
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider block", colors.text.muted)}>Slot</label>
                  <input
                    type="text"
                    value={item.slot}
                    onChange={(e) => updateItem(item.id, { slot: e.target.value })}
                    className={cn("w-full py-2.5 px-3 text-xs font-semibold outline-none transition-colors", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                    placeholder="crypto, stocks, custom_slot"
                  />
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider block", colors.text.muted)}>Provider</label>
                  <input
                    type="text"
                    value={item.provider}
                    onChange={(e) => updateItem(item.id, { provider: e.target.value })}
                    className={cn("w-full py-2.5 px-3 text-xs font-semibold outline-none transition-colors", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                    placeholder="CoinGecko, AlphaVantage, custom provider"
                  />
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider block", colors.text.muted)}>Display Name</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    className={cn("w-full py-2.5 px-3 text-xs font-semibold outline-none transition-colors", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                    placeholder="Human readable name"
                  />
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider block", colors.text.muted)}>API Key</label>
                  <input
                    type="password"
                    value={item.apiKey}
                    onChange={(e) => updateItem(item.id, { apiKey: e.target.value })}
                    className={cn("w-full py-2.5 px-3 text-xs font-semibold outline-none transition-colors", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                    placeholder="Paste API key here"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className={cn("text-[9px] font-black uppercase tracking-wider block", colors.text.muted)}>Base URL</label>
                  <input
                    type="text"
                    value={item.endpoint}
                    onChange={(e) => updateItem(item.id, { endpoint: e.target.value })}
                    className={cn("w-full py-2.5 px-3 text-xs font-semibold outline-none transition-colors", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                    placeholder="https://api.example.com/v1"
                  />
                </div>
              </div>

              <div className={cn("pt-2 border-t", "border-zinc-800/50")}>
                {testApiButton(testKey, async () => {
                  if (!item.apiKey) return { ok: false, error: "API key kosong" }
                  const url = item.endpoint || ""
                  if (!url) return { ok: false, error: "Endpoint kosong" }

                  if (item.slot === "crypto") {
                    const testUrl = `${url}/simple/price?ids=bitcoin&vs_currencies=usd${item.provider.toLowerCase().includes("coingecko") ? `&x_cg_pro_api_key=${item.apiKey}` : ""}`
                    const res = await fetch(testUrl)
                    if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                    return { ok: true }
                  }

                  if (item.slot === "exchange_rate") {
                    const testUrl = `${url}/${item.apiKey}/latest/USD`
                    const res = await fetch(testUrl)
                    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                    return { ok: true }
                  }

                  if (item.slot === "stocks") {
                    const testUrl = `${url}/quote?symbol=AAPL&token=${item.apiKey}`
                    const res = await fetch(testUrl)
                    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                    return { ok: true }
                  }

                  if (item.slot === "metals") {
                    const testUrl = `${url}/latest?access_key=${item.apiKey}&base=USD&symbols=XAU`
                    const res = await fetch(testUrl)
                    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                    return { ok: true }
                  }

                  const res = await fetch(url)
                  if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                  return { ok: true }
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className={cn("text-[10px] leading-relaxed max-w-2xl", colors.text.muted)}>
          Kamu bisa menambah provider baru, mengganti provider yang sudah ada, atau mematikan slot tertentu tanpa mengubah kode user page.
        </p>
        <button
          onClick={saveIntegrations}
          disabled={isSaving}
          className={cn("text-xs px-6 py-3 transition-all active:scale-95 disabled:opacity-60", colors.success.bg, colors.success.hover, colors.text.inverse, "font-extrabold", radius.dialog, shadows.md)}
        >
          {isSaving ? "Menyimpan..." : "Save API Integrations"}
        </button>
      </div>
    </div>
  )
}
