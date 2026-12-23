"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Database, LogOut, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  const router = useRouter();
  const { isFirebaseConfigured, isDemoMode, resetDemoData, logout } = useStudyBuddy();

  return (
    <AppShell>
      <div className="max-w-2xl space-y-5">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">Settings</h1>

        <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-[#202136] flex items-center gap-2">
              <Database className="w-5 h-5 text-[#7257E8]" />
              Backend Connection
            </h2>
            <Badge variant={isFirebaseConfigured ? "mint" : "sunny"}>
              {isFirebaseConfigured ? "Firebase Connected" : "Demo Only"}
            </Badge>
          </div>
          <p className="text-sm text-[#777A91]">
            Project ID: <code className="bg-[#F8F8FC] px-1.5 py-0.5 rounded font-semibold">life-xp-f4048</code>
          </p>
          {isFirebaseConfigured && (
            <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Firebase Auth, Firestore, Realtime Database & Storage are initialized via environment variables.
            </p>
          )}
        </div>

        {isDemoMode && (
          <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-6 space-y-3">
            <h2 className="font-extrabold text-[#202136]">Demo Mode Data</h2>
            <p className="text-sm text-[#777A91]">
              You are currently previewing StudyBuddy in Demo Mode. Reset to restore fresh sample students, groups, sessions, and goals.
            </p>
            <button
              onClick={resetDemoData}
              className="px-4 py-2.5 rounded-2xl bg-[#EEE9FF] hover:bg-[#E1D8FF] text-[#5E43D4] text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset Demo Data
            </button>
          </div>
        )}

        <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-6">
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#FFE8E8] hover:bg-rose-200 text-[#991B1B] text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </AppShell>
  );
}
