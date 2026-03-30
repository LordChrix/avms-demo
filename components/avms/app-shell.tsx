"use client"

import { useStore, PORTAL_CFG, NAV } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Bell, LogOut, ChevronRight, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { PortalIcon, NigeriaCoatOfArms } from "./stakeholder-logos"

// Portal components
import { AdminPortal } from "./portals/admin-portal"
import { HotelPortal } from "./portals/hotel-portal"
import { InsurerPortal } from "./portals/insurer-portal"
import { NtdcPortal } from "./portals/ntdc-portal"
import { LawEnforcementPortal } from "./portals/law-enforcement-portal"

export function AppShell() {
  const portal = useStore((s) => s.portal)
  const user = useStore((s) => s.user)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const logout = useStore((s) => s.logout)
  const alerts = useStore((s) => s.alerts)
  
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  if (!portal || !user) return null

  const portalConfig = PORTAL_CFG[portal]
  const navItems = NAV[portal]
  const activeAlerts = alerts.filter(a => a.status === "active").length

  const renderPortal = () => {
    switch (portal) {
      case "admin":
        return <AdminPortal />
      case "hotel":
        return <HotelPortal />
      case "insurer":
        return <InsurerPortal />
      case "ntdc":
        return <NtdcPortal />
      case "law":
        return <LawEnforcementPortal />
      default:
        return null
    }
  }

  const NavContent = () => (
    <>
      <div className="text-[10px] font-bold uppercase tracking-wider text-white/30 px-5 pt-4 pb-2">
        Navigation
      </div>
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => {
            setView(item.id)
            setMobileNavOpen(false)
          }}
          className={cn(
            "flex items-center gap-3 px-5 py-3 text-[13px] text-white/70 font-medium border-l-[3px] border-transparent transition-all text-left w-full",
            view === item.id
              ? "bg-white/10 text-white font-semibold border-l-[#b5860d]"
              : "hover:bg-white/[0.07] hover:text-white"
          )}
        >
          <span className="text-base opacity-80">{item.ic}</span>
          <span className="flex-1">{item.lb}</span>
          {item.badge && (
            <span className="bg-destructive text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {item.badge}
            </span>
          )}
          <ChevronRight className={cn(
            "w-4 h-4 opacity-0 transition-opacity",
            view === item.id && "opacity-50"
          )} />
        </button>
      ))}
    </>
  )

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="h-14 bg-[#004d2a] flex items-center justify-between px-4 md:px-6 shrink-0 shadow-lg z-20">
        <div className="flex items-center gap-3">
          {/* Mobile menu */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[260px] p-0 bg-[#004d2a] border-[#006d3c]">
              <div className="p-4 border-b border-white/10">
                <div className="text-sm font-bold text-white">AVMS VisitGuard</div>
                <div className="text-[10px] text-white/50">Navigation Menu</div>
              </div>
              <NavContent />
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <NigeriaCoatOfArms size={36} />
          
          <div className="hidden sm:block">
            <div className="text-sm font-bold text-white">AVMS VisitGuard Insurance</div>
            <div className="text-[10px] text-white/50 tracking-wide">Federal Republic of Nigeria - NTDC</div>
          </div>

          <div className="hidden md:block w-px h-6 bg-white/15 mx-2" />
          
          <div className="hidden md:flex bg-white/[0.12] border border-white/[0.18] text-white px-3 py-1.5 rounded-full text-[11px] font-semibold items-center gap-2">
            <PortalIcon portal={portal} size={20} />
            {portalConfig.name}
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Bell className="w-5 h-5 text-white/75" />
            {activeAlerts > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-[#004d2a]" />
            )}
          </button>

          {/* User info */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/[0.18] flex items-center justify-center text-[13px] font-bold text-white shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="hidden md:block">
              <div className="text-[13px] font-semibold text-white">{user.name}</div>
              <div className="text-[10px] text-white/55">{user.role}</div>
            </div>
          </div>

          {/* Logout */}
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-white/85 hover:text-white hover:bg-white/10 gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Desktop */}
        <aside className="hidden md:flex w-[240px] bg-[#004d2a] shrink-0 overflow-y-auto flex-col border-r border-white/[0.06]">
          <NavContent />
          
          <div className="mt-auto px-5 py-4 border-t border-white/[0.07]">
            <div className="text-[10px] text-white/25">AVMS v2.6 - Build FR008</div>
            <div className="text-[10px] text-white/25">Nigeria Tourism Dev. Corp.</div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#f0f4f1]">
          {renderPortal()}
        </main>
      </div>
    </div>
  )
}
