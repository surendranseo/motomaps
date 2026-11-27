"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, ExternalLink, Bell } from "lucide-react";
import { MotorMapLogo } from "@/components/brand/MotorMapLogo";

export interface NavItem {
  id: string;
  label: string;
  badge?: number;
}

export interface ShellNotification {
  id: string;
  label: string;
  detail: string;
  tab: string;
}

export function DashboardShell({
  title,
  roleLabel,
  userName,
  navItems,
  activeTab,
  onTabChange,
  notificationsCount = 0,
  notifications = [],
  logoutRedirect = "/login/",
  headerExtras,
  children,
}: {
  title: string;
  roleLabel: string;
  userName: string;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  notificationsCount?: number;
  notifications?: ShellNotification[];
  logoutRedirect?: string;
  headerExtras?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(logoutRedirect);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0B2D6B] text-white shrink-0 border-r border-[#16408C]">
        <div className="p-5 border-b border-white/10 space-y-2">
          <Link href="/" className="inline-block">
            <MotorMapLogo variant="dark" className="h-11 w-auto" />
          </Link>
          <p className="text-[11px] uppercase tracking-wider text-orange-300 font-semibold">{roleLabel}</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer text-left ${
                  active ? "bg-[#FF6B00] text-white font-semibold" : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.badge != null && item.badge > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${active ? "bg-white text-[#FF6B00]" : "bg-[#FF6B00] text-white"}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-md bg-white/10 hover:bg-white/15 text-white"
          >
            <span>Public Marketplace</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-slate-300 hover:text-white hover:bg-red-500/20 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#E4E7EC] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-md border border-[#E4E7EC] text-[#0B2D6B]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0B2D6B] truncate font-heading">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            {headerExtras}
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-md border border-[#E4E7EC] text-[#0B2D6B] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#FF6B00] text-white text-[10px] font-bold flex items-center justify-center">
                    {notificationsCount}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E4E7EC] rounded-lg shadow-lg p-3 z-50 text-xs space-y-2">
                  <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-2">
                    <span className="font-bold text-[#0B2D6B]">Action Notifications</span>
                    <button type="button" onClick={() => setBellOpen(false)} className="text-[#667085] hover:text-[#0B2D6B] cursor-pointer">
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-[#667085] py-2">All queues are clear.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onTabChange(n.tab);
                            setBellOpen(false);
                          }}
                          className="w-full text-left p-2 rounded hover:bg-[#F5F7FA] border border-transparent hover:border-[#E4E7EC] cursor-pointer"
                        >
                          <p className="font-semibold text-[#0B2D6B]">{n.label}</p>
                          <p className="text-[11px] text-[#667085]">{n.detail}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-[#0B2D6B]">{userName}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#667085]">{roleLabel}</p>
            </div>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#0B2D6B] text-white p-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-left ${
                    activeTab === item.id ? "bg-[#FF6B00] text-white font-semibold" : "bg-white/5 text-slate-200"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.badge != null && item.badge > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-bold">{item.badge}</span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/15">
              <Link href="/" onClick={() => setMobileOpen(false)} className="px-3 py-1.5 text-xs text-slate-200">
                Public Marketplace →
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 text-xs text-red-300"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-3 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
