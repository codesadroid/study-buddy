"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  Users,
  CalendarDays,
  MessageCircle,
  Timer,
  Target,
  User,
  Settings,
  LogOut,
  Flame,
  Sparkles,
  Radio,
} from "lucide-react";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/groups", label: "Study Groups", icon: Users },
  { href: "/sessions", label: "Sessions", icon: CalendarDays },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/focus", label: "Focus Rooms", icon: Timer },
  { href: "/goals", label: "Goals & Streaks", icon: Target },
];

const MOBILE_NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/messages", label: "Chat", icon: MessageCircle },
  { href: "/goals", label: "Goals", icon: Target },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    currentUser,
    isDemoMode,
    toggleStudyNow,
    logout,
    connections,
    conversations,
  } = useStudyBuddy();

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F8FC] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#7257E8] flex items-center justify-center text-white shadow-lg animate-pulse-soft">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-[#777A91]">Loading StudyBuddy...</p>
        </div>
      </div>
    );
  }

  const pendingIncoming = connections.filter(
    (c) => c.toUserId === currentUser.id && c.status === "pending"
  ).length;

  const unreadMessages = conversations.reduce(
    (sum, c) => sum + (c.unreadCount[currentUser.id] || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#EBEAF2] z-30">
        <div className="p-5 flex items-center gap-2.5">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7257E8] to-[#477BFA] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#202136]">
                Study<span className="text-[#7257E8]">Buddy</span>
              </span>
              {isDemoMode && (
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#7257E8] -mt-1">
                  Demo Mode
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* Study Now Toggle Card */}
        <div className="px-4 mb-4">
          <button
            onClick={() => toggleStudyNow(!currentUser.isStudyingNow)}
            className={cn(
              "w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border text-sm font-semibold transition",
              currentUser.isStudyingNow
                ? "bg-[#DDF8E9] border-emerald-200 text-[#166534]"
                : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91] hover:border-[#7257E8]/40 hover:text-[#202136]"
            )}
          >
            <span className="flex items-center gap-2">
              <Radio
                className={cn(
                  "w-4 h-4",
                  currentUser.isStudyingNow ? "text-emerald-600 animate-pulse" : "text-[#777A91]"
                )}
              />
              {currentUser.isStudyingNow ? "Studying Now" : "Go Live"}
            </span>
            <span
              className={cn(
                "w-2.5 h-2.5 rounded-full",
                currentUser.isStudyingNow ? "bg-emerald-500" : "bg-[#D1CFE0]"
              )}
            />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            const badgeCount =
              item.href === "/discover"
                ? pendingIncoming
                : item.href === "/messages"
                ? unreadMessages
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition",
                  active
                    ? "bg-[#EEE9FF] text-[#7257E8]"
                    : "text-[#777A91] hover:bg-[#F8F8FC] hover:text-[#202136]"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  {item.label}
                </span>
                {badgeCount > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#FF8E8E] text-white text-[11px] font-bold flex items-center justify-center">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom User Section */}
        <div className="p-3 border-t border-[#EBEAF2] space-y-1">
          <Link
            href="/profile"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-2xl transition",
              pathname === "/profile"
                ? "bg-[#EEE9FF] text-[#7257E8]"
                : "hover:bg-[#F8F8FC]"
            )}
          >
            <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" online={currentUser.isStudyingNow} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202136] truncate">
                {currentUser.fullName}
              </p>
              <p className="text-xs text-[#777A91] flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500" />
                {currentUser.streakCurrent} day streak
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-1 px-1">
            <Link
              href="/settings"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-[#777A91] hover:bg-[#F8F8FC] hover:text-[#202136] transition"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </Link>
            <button
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-[#777A91] hover:bg-[#FFE8E8] hover:text-[#B91C1C] transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#EBEAF2] px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7257E8] to-[#477BFA] flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-[#202136]">
            Study<span className="text-[#7257E8]">Buddy</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleStudyNow(!currentUser.isStudyingNow)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border",
              currentUser.isStudyingNow
                ? "bg-[#DDF8E9] border-emerald-200 text-[#166534]"
                : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
            )}
          >
            <span
              className={cn(
                "w-2 h-2 rounded-full",
                currentUser.isStudyingNow ? "bg-emerald-500 animate-pulse" : "bg-[#C7C5D6]"
              )}
            />
            {currentUser.isStudyingNow ? "Live" : "Study"}
          </button>
          <Link href="/profile">
            <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" online={currentUser.isStudyingNow} />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-10 min-w-0">
        {isDemoMode && (
          <div className="bg-[#EEE9FF] border-b border-[#DDD5FF] px-4 md:px-8 py-1.5 flex items-center justify-between gap-2 text-xs font-medium text-[#5E43D4]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <strong>Demo Mode:</strong> Exploring with realistic sample data. Changes save locally in your browser.
            </span>
            <Link href="/settings" className="underline font-semibold whitespace-nowrap hover:text-[#432BB5]">
              Settings
            </Link>
          </div>
        )}
        <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#EBEAF2] px-2 py-2 flex items-center justify-around">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl text-[11px] font-semibold transition",
                active ? "text-[#7257E8] bg-[#EEE9FF]" : "text-[#777A91]"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
