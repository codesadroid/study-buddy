"use client";

import { useEffect, useState } from "react";
import { Plus, Flame, Trophy, CheckCircle2, Trash2, Timer, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { computeAchievements } from "@/lib/demo-data";
import { getSubjectColor } from "@/lib/utils";
import { SUBJECT_OPTIONS } from "@/types";

export default function GoalsPage() {
  const {
    currentUser,
    goals,
    connections,
    createGoal,
    updateGoalProgress,
    toggleGoalComplete,
    deleteGoal,
  } = useStudyBuddy();
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState<string>("Computer Science");
  const [targetValue, setTargetValue] = useState(5);
  const [unit, setUnit] = useState("hours");
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    setDeadline(new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]);
  }, []);

  if (!currentUser) return null;

  const acceptedCount = connections.filter((c) => c.status === "accepted").length;
  const badges = computeAchievements(currentUser, goals, acceptedCount);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createGoal({
      title: title.trim(),
      description: description.trim(),
      subject,
      sharedWithIds: [],
      targetValue,
      currentValue: 0,
      unit,
      deadline,
    });
    setTitle("");
    setDescription("");
    setOpen(false);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">
            Goals & Streaks
          </h1>
          <p className="text-sm text-[#777A91] mt-1">
            Track milestones, stay consistent, and unlock achievement badges.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold flex items-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {/* Streak Banner */}
      <div className="grid sm:grid-cols-3 gap-4 mb-7">
        <div className="rounded-[24px] bg-gradient-to-br from-[#FFF0B8] to-[#FFE28A] p-5 text-[#854D0E]">
          <Flame className="w-6 h-6 mb-2" />
          <p className="text-3xl font-extrabold">{currentUser.streakCurrent} days</p>
          <p className="text-xs font-bold">Current Study Streak</p>
        </div>
        <div className="rounded-[24px] bg-[#EEE9FF] p-5 text-[#5E43D4]">
          <Trophy className="w-6 h-6 mb-2" />
          <p className="text-3xl font-extrabold">{currentUser.streakLongest} days</p>
          <p className="text-xs font-bold">Longest Streak Ever</p>
        </div>
        <div className="rounded-[24px] bg-[#DDF8E9] p-5 text-[#166534]">
          <Timer className="w-6 h-6 mb-2" />
          <p className="text-3xl font-extrabold">{currentUser.totalFocusMinutes} min</p>
          <p className="text-xs font-bold">Total Focus Logged</p>
        </div>
      </div>

      {/* Goals List */}
      <div className="space-y-3 mb-8">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
          return (
            <div
              key={goal.id}
              className="rounded-[24px] bg-white border border-[#EBEAF2] p-5 shadow-[0_2px_12px_rgba(32,33,54,0.04)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getSubjectColor(goal.subject)}`}>
                      {goal.subject}
                    </span>
                    <span className="text-[11px] font-semibold text-[#777A91]">
                      Due {goal.deadline}
                    </span>
                    {goal.completed && <Badge variant="mint">Completed</Badge>}
                  </div>
                  <h3 className={`font-extrabold text-base ${goal.completed ? "line-through text-[#777A91]" : "text-[#202136]"}`}>
                    {goal.title}
                  </h3>
                  {goal.description && (
                    <p className="text-xs text-[#777A91] mt-0.5">{goal.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateGoalProgress(goal.id, goal.currentValue + 1)}
                    className="px-3 py-1.5 rounded-xl bg-[#EEE9FF] text-[#5E43D4] text-xs font-bold hover:bg-[#E1D8FF] cursor-pointer"
                  >
                    +1 {goal.unit}
                  </button>
                  <button
                    onClick={() => toggleGoalComplete(goal.id)}
                    className="p-2 rounded-xl bg-[#DDF8E9] text-[#166534] hover:bg-emerald-200 cursor-pointer"
                    title="Mark complete"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="p-2 rounded-xl hover:bg-[#FFE8E8] text-[#777A91] hover:text-rose-600 cursor-pointer"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2.5 rounded-full bg-[#EBEAF2] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7257E8] to-[#477BFA] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#7257E8] w-24 text-right">
                  {goal.currentValue}/{goal.targetValue} {goal.unit}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievements */}
      <h2 className="text-lg font-extrabold text-[#202136] mb-4">Achievement Badges</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {badges.map((badge) => {
          const Icon =
            badge.icon === "flame"
              ? Flame
              : badge.icon === "timer"
              ? Timer
              : badge.icon === "users"
              ? Users
              : Trophy;
          return (
            <div
              key={badge.id}
              className={`rounded-[22px] border p-5 ${
                badge.unlocked
                  ? "bg-white border-[#EBEAF2]"
                  : "bg-[#F8F8FC] border-dashed border-[#D8D6E5] opacity-75"
              }`}
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${badge.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="font-extrabold text-sm text-[#202136]">{badge.title}</p>
              <p className="text-xs text-[#777A91] mt-0.5">{badge.description}</p>
              <p className="text-[11px] font-bold text-[#7257E8] mt-3">
                {badge.unlocked ? "Unlocked! 🎉" : `${badge.progress}/${badge.target}`}
              </p>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Study Goal">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Solve 15 math practice problems"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details..."
            className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={1}
              value={targetValue}
              onChange={(e) => setTargetValue(Number(e.target.value))}
              placeholder="Target"
              className="px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
            />
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Unit (hours, problems...)"
              className="px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl bg-[#7257E8] text-white font-bold text-sm cursor-pointer">
            Save Goal
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
