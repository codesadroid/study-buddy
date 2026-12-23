"use client";

import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Plus, Users, CheckCircle2, Timer } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatTimeRemaining, getSubjectColor } from "@/lib/utils";
import { SUBJECT_OPTIONS, type PomodoroPhase } from "@/types";

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: "Focus Sprint",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

export default function FocusRoomsPage() {
  const {
    currentUser,
    focusRooms,
    getStudentById,
    createFocusRoom,
    joinFocusRoom,
    toggleFocusRoomTimer,
    resetFocusRoomTimer,
    completeFocusRoomRound,
  } = useStudyBuddy();

  const [activeRoomId, setActiveRoomId] = useState<string>(focusRooms[0]?.id || "");
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState<string>("Computer Science");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);

  useEffect(() => {
    setTick(Date.now());
    const id = setInterval(() => setTick(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  if (!currentUser) return null;

  const activeRoom = focusRooms.find((r) => r.id === activeRoomId) || focusRooms[0];

  const remainingSeconds = activeRoom
    ? activeRoom.isRunning && activeRoom.phaseEndsAt
      ? Math.max(0, Math.round((activeRoom.phaseEndsAt - tick) / 1000))
      : activeRoom.remainingSecondsWhenPaused
    : 0;

  const phaseTotalSeconds = activeRoom
    ? (activeRoom.phase === "focus"
        ? activeRoom.focusMinutes
        : activeRoom.phase === "shortBreak"
        ? activeRoom.shortBreakMinutes
        : activeRoom.longBreakMinutes) * 60
    : 1;

  const progressPct = Math.min(100, Math.round(((phaseTotalSeconds - remainingSeconds) / phaseTotalSeconds) * 100));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const room = createFocusRoom({
      name: name.trim(),
      subject,
      privacy: "public",
      focusMinutes,
      shortBreakMinutes,
      longBreakMinutes,
    });
    setActiveRoomId(room.id);
    setName("");
    setOpen(false);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">
            Pomodoro Focus Rooms
          </h1>
          <p className="text-sm text-[#777A91] mt-1">
            Timestamp-synced timers so everyone in the room stays on the exact same sprint.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold flex items-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Room
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Active Timer Stage */}
        {activeRoom && (
          <div className="lg:col-span-8 rounded-[28px] bg-white border border-[#EBEAF2] p-6 md:p-10 shadow-[0_8px_28px_rgba(32,33,54,0.05)] flex flex-col items-center text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${getSubjectColor(activeRoom.subject)}`}>
                {activeRoom.subject}
              </span>
              <Badge variant={activeRoom.phase === "focus" ? "purple" : "mint"}>
                {PHASE_LABELS[activeRoom.phase]}
              </Badge>
              <Badge variant="sunny">Round {activeRoom.completedRounds + 1}</Badge>
            </div>

            <h2 className="text-xl md:text-2xl font-extrabold text-[#202136] mb-6">
              {activeRoom.name}
            </h2>

            {/* Phase Selector */}
            <div className="inline-flex p-1 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2] mb-8">
              {(["focus", "shortBreak", "longBreak"] as PomodoroPhase[]).map((p) => (
                <button
                  key={p}
                  onClick={() => resetFocusRoomTimer(activeRoom.id, p)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeRoom.phase === p
                      ? "bg-white text-[#7257E8] shadow-sm"
                      : "text-[#777A91] hover:text-[#202136]"
                  }`}
                >
                  {PHASE_LABELS[p]}
                </button>
              ))}
            </div>

            {/* Countdown */}
            <div className="text-6xl md:text-7xl font-extrabold tracking-tight tabular-nums text-[#202136] mb-4">
              {formatTimeRemaining(remainingSeconds)}
            </div>

            <div className="w-full max-w-md h-3 rounded-full bg-[#EEE9FF] overflow-hidden mb-8">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7257E8] to-[#477BFA] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                onClick={() => toggleFocusRoomTimer(activeRoom.id)}
                className="px-7 py-3.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                {activeRoom.isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                {activeRoom.isRunning ? "Pause" : "Start Sprint"}
              </button>
              <button
                onClick={() => resetFocusRoomTimer(activeRoom.id)}
                className="px-4 py-3.5 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2] text-[#202136] font-bold hover:bg-[#EEE9FF] transition cursor-pointer"
                title="Reset Timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              <button
                onClick={() => completeFocusRoomRound(activeRoom.id)}
                className="px-4 py-3.5 rounded-2xl bg-[#DDF8E9] text-[#166534] font-bold text-sm flex items-center gap-1.5 hover:bg-emerald-200 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Complete Round
              </button>
            </div>

            {/* Participants */}
            <div className="w-full pt-6 border-t border-[#EBEAF2] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#777A91] flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                {activeRoom.participantIds.length} studying in this room
              </span>
              <div className="flex items-center -space-x-2">
                {activeRoom.participantIds.map((pid) => {
                  const p = getStudentById(pid);
                  if (!p) return null;
                  return <Avatar key={pid} name={p.fullName} size="sm" online />;
                })}
              </div>
            </div>
          </div>
        )}

        {/* Room List */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-sm font-extrabold text-[#202136] px-1 flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#7257E8]" />
            Available Focus Rooms
          </h3>
          {focusRooms.map((room) => {
            const selected = activeRoom?.id === room.id;
            return (
              <button
                key={room.id}
                onClick={() => {
                  joinFocusRoom(room.id);
                  setActiveRoomId(room.id);
                }}
                className={`w-full text-left rounded-[22px] p-4 border transition cursor-pointer ${
                  selected
                    ? "bg-[#EEE9FF] border-[#7257E8]"
                    : "bg-white border-[#EBEAF2] hover:border-[#7257E8]/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-sm text-[#202136]">{room.name}</span>
                  <span className="text-[11px] font-bold text-[#7257E8]">
                    {room.focusMinutes}m/{room.shortBreakMinutes}m
                  </span>
                </div>
                <p className="text-xs text-[#777A91]">
                  {room.subject} • {room.participantIds.length} active • {room.isRunning ? "Running" : "Paused"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Focus Room">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Room name (e.g. Finals Deep Work)"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          >
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-[#777A91]">Focus (m)</label>
              <input type="number" min={10} max={90} value={focusMinutes} onChange={(e) => setFocusMinutes(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#777A91]">Short (m)</label>
              <input type="number" min={3} max={20} value={shortBreakMinutes} onChange={(e) => setShortBreakMinutes(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#777A91]">Long (m)</label>
              <input type="number" min={10} max={45} value={longBreakMinutes} onChange={(e) => setLongBreakMinutes(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm" />
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl bg-[#7257E8] text-white font-bold text-sm cursor-pointer">
            Launch Focus Room
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
