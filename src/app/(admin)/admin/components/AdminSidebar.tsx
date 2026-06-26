"use client"
import Image from "next/image"
import {
  LayoutDashboard, Wrench, Users, Cpu, Coins, Share2, Settings, Key, Terminal,
  MessageSquareText, MessageSquareQuote, TrendingUp, Globe, User,
} from "lucide-react"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"

interface AdminSidebarProps {
  currentTab: string
  router: AppRouterInstance
}

export default function AdminSidebar({ currentTab, router }: AdminSidebarProps) {
  return (
    <aside className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col justify-between shrink-0">
      <div className="space-y-8">
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-xl bg-zinc-900 flex items-center justify-center shadow-lg overflow-hidden">
            <Image src="/assets/logonexai.webp" alt="Nexai" width={34} height={34} className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-tight text-white uppercase leading-none">NEXAI ADMIN</h1>
            <span className="text-[9px] font-black tracking-wider text-emerald-400 uppercase mt-1 block">Console v3.0</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Operasional</span>
          {[
            { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard },
            { id: "feature-flags", label: "Feature Flags", icon: Wrench },
            { id: "users", label: "Subscription Directory", icon: Users },
            { id: "ai-cost-registry", label: "AI Cost & Registry", icon: Cpu },
            { id: "monetization", label: "Monetization Center", icon: Coins },
            { id: "moderation", label: "Public Share Moderation", icon: Share2 },
            { id: "product-settings", label: "Product Configuration", icon: Settings },
            { id: "api-management", label: "API Management", icon: Key },
            { id: "audit-logs", label: "Admin Audit Logs", icon: Terminal },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                  active
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-emerald-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Feedback Center</span>
          {[
            { id: "feedback-center", label: "Feedback Overview", icon: MessageSquareText },
            { id: "testimonial-center", label: "Testimonial Center", icon: MessageSquareQuote },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                  active
                    ? "bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-md shadow-amber-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-amber-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Campaigns</span>
          {[
            { id: "campaigns", label: "Campaign Manager", icon: TrendingUp },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                  active
                    ? "bg-sky-500/10 border border-sky-500/20 text-sky-400 shadow-md shadow-sky-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-sky-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Marketing</span>
          {[
            { id: "cms", label: "Landing Page CMS", icon: Globe },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                  active
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-emerald-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-6">
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider px-3 mb-2 block">Profile & Security</span>
          {[
            { id: "profile", label: "Admin Profile", icon: User },
          ].map((tab) => {
            const active = currentTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => router.push(`/admin?tab=${tab.id}`)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left outline-none ${
                  active
                    ? "bg-violet-500/10 border border-violet-500/20 text-violet-400 shadow-md shadow-violet-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-violet-400" : "text-zinc-500"}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
