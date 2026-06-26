"use client"
import React from "react"
import { Activity, DollarSign, TrendingUp, Sparkles, RefreshCw } from "lucide-react"
import { useApp } from "@/context/AppContext"
import AdminHeader from "../../components/AdminHeader"

export default function AdminApiTest() {
  const { productConfig, updateProductConfig } = useApp()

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
        title="API Integrations Management"
        description="Konfigurasi API key dan endpoint untuk layanan eksternal (harga crypto, saham, emas, dan kurs)."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">CoinGecko API</h3>
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Crypto Prices</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key (opsional)</label>
              <input
                type="password"
                value={productConfig.apiCoinGeckoKey}
                onChange={(e) => updateProductConfig({ apiCoinGeckoKey: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="Pro API key (kosongkan untuk free tier)"
              />
            </div>
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
              <input
                type="text"
                value={productConfig.apiCoinGeckoEndpoint}
                onChange={(e) => updateProductConfig({ apiCoinGeckoEndpoint: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="https://api.coingecko.com/api/v3"
              />
            </div>
            <div className="pt-2 border-t border-zinc-800/50">
              {testApiButton("coingecko", async () => {
                const url = productConfig.apiCoinGeckoKey
                  ? `${productConfig.apiCoinGeckoEndpoint}/simple/price?ids=bitcoin&vs_currencies=usd&x_cg_pro_api_key=${productConfig.apiCoinGeckoKey}`
                  : `${productConfig.apiCoinGeckoEndpoint}/simple/price?ids=bitcoin&vs_currencies=usd`
                const res = await fetch(url)
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` }
                const data = await res.json()
                if (!data?.bitcoin?.usd) return { ok: false, error: "Respons tidak valid" }
                return { ok: true }
              })}
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">ExchangeRate-API</h3>
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">USD → IDR Conversion</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
              <input
                type="password"
                value={productConfig.apiExchangeRateKey}
                onChange={(e) => updateProductConfig({ apiExchangeRateKey: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="exchangerate-api key"
              />
            </div>
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
              <input
                type="text"
                value={productConfig.apiExchangeRateEndpoint}
                onChange={(e) => updateProductConfig({ apiExchangeRateEndpoint: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="https://v6.exchangerate-api.com/v6"
              />
            </div>
            <div className="pt-2 border-t border-zinc-800/50">
              {testApiButton("exchangerate", async () => {
                if (!productConfig.apiExchangeRateKey) return { ok: false, error: "API key kosong" }
                const url = `${productConfig.apiExchangeRateEndpoint}/${productConfig.apiExchangeRateKey}/latest/USD`
                const res = await fetch(url)
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                const data = await res.json()
                if (data.result !== "success") return { ok: false, error: data["error-type"] || "Gagal" }
                return { ok: true }
              })}
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Finnhub API</h3>
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">US Stock Prices</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
              <input
                type="password"
                value={productConfig.apiFinnhubKey}
                onChange={(e) => updateProductConfig({ apiFinnhubKey: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="finnhub API key"
              />
            </div>
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
              <input
                type="text"
                value={productConfig.apiFinnhubEndpoint}
                onChange={(e) => updateProductConfig({ apiFinnhubEndpoint: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="https://finnhub.io/api/v1"
              />
            </div>
            <div className="pt-2 border-t border-zinc-800/50">
              {testApiButton("finnhub", async () => {
                if (!productConfig.apiFinnhubKey) return { ok: false, error: "API key kosong" }
                const url = `${productConfig.apiFinnhubEndpoint}/quote?symbol=AAPL&token=${productConfig.apiFinnhubKey}`
                const res = await fetch(url)
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                const data = await res.json()
                if (data.c === undefined || data.c === 0) return { ok: false, error: "Respons invalid (mungkin key salah/limit)" }
                return { ok: true }
              })}
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Metals API</h3>
              <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Gold (XAU) Prices</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">API Key</label>
              <input
                type="password"
                value={productConfig.apiMetalsKey}
                onChange={(e) => updateProductConfig({ apiMetalsKey: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="metals-api access key"
              />
            </div>
            <div>
              <label className="text-[9px] font-black uppercase tracking-wider text-zinc-500 block mb-1">Base URL</label>
              <input
                type="text"
                value={productConfig.apiMetalsEndpoint}
                onChange={(e) => updateProductConfig({ apiMetalsEndpoint: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl py-2.5 px-3 text-xs font-semibold text-white placeholder-zinc-600 outline-none transition-colors"
                placeholder="https://metals-api.com/api"
              />
            </div>
            <div className="pt-2 border-t border-zinc-800/50">
              {testApiButton("metals", async () => {
                if (!productConfig.apiMetalsKey) return { ok: false, error: "API key kosong" }
                const url = `${productConfig.apiMetalsEndpoint}/latest?access_key=${productConfig.apiMetalsKey}&base=USD&symbols=XAU`
                const res = await fetch(url)
                if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
                const data = await res.json()
                if (!data.success) return { ok: false, error: data.error?.message || "API key invalid" }
                return { ok: true }
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
        <p className="text-[10px] text-zinc-500 leading-relaxed">
          <span className="text-amber-400 font-bold">Peringatan:</span> API key akan disimpan di localStorage dan dikirim dari browser.
          Untuk production, gunakan backend proxy untuk melindungi API key dari eksposur publik.
        </p>
      </div>
    </div>
  )
}
