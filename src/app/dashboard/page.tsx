"use client";

import Link from "next/link";
import {
  Clock,
  Flame,
  Target,
  CalendarDays,
  ArrowRight,
  Users,
  Radio,
  Sparkles,
  UserPlus,
  Check,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { calculateCompatibility } from "@/lib/compatibility";
import {
  formatSessionDate,
  getFirstName,
  getSubjectColor,
} from "@/lib/utils";

const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DashboardPage() {
  const {
    currentUser,
    students,
    groups,
    sessions,
    goals,
    getConnectionWith,
    sendConnectionRequest,
  } = useStudyBuddy();

  if (!currentUser) return null;

  const weeklyTotal = currentUser.weeklyStudyHours.reduce((a, b) => a + b, 0);
  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const today = new Date().toISOString().split("T")[0];
  const upcomingSessions = sessions
    .filter((s) => s.date >= today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    .slice(0, 2);

  const recommended = students
    .map((student) => ({
      student,
      compatibility: calculateCompatibility(currentUser, student),
    }))
    .sort((a, b) => b.compatibility.overall - a.compatibility.overall)
    .slice(0, 3);

  const studyingNow = students
    .filter((s) => s.isStudyingNow && (!s.studyingUntil || s.studyingUntil > Date.now()))
    .slice(0, 4);

  const myGroups = groups.filter((g) => g.memberIds.includes(currentUser.id)).slice(0, 3);
  const activeGoals = goals.filter((g) => !g.completed).slice(0, 2);
  const maxWeekly = Math.max(5, ...currentUser.weeklyStudyHours);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#202136]">
              Hey, {getFirstName(currentUser.fullName)}! 👋
            </h1>
            <p className="text-sm text-[#777A91] mt-1.5">
              Ready to make today productive? You&apos;re on a{" "}
              <span className="font-bold text-[#7257E8]">{currentUser.streakCurrent}-day streak</span>.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/focus"
              className="px-5 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold shadow-sm transition flex items-center gap-2"
            >
              <Radio className="w-4 h-4" />
              Join Focus Room
            </Link>
            <Link
              href="/discover"
              className="px-5 py-2.5 rounded-2xl bg-white border border-[#EBEAF2] hover:border-[#7257E8]/40 text-[#202136] text-sm font-bold transition"
            >
              Find Buddies
            </Link>
          </div>
        </div>

        {/* Daily Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              label: "Study Hours (Week)",
              value: `${weeklyTotal.toFixed(1)}h`,
              icon: Clock,
              color: "bg-[#EEE9FF] text-[#7257E8]",
            },
            {
              label: "Current Streak",
              value: `${currentUser.streakCurrent} days`,
              icon: Flame,
              color: "bg-[#FFF0B8] text-[#854D0E]",
            },
            {
              label: "Completed Goals",
              value: `${completedGoalsCount}/${goals.length}`,
              icon: Target,
              color: "bg-[#DDF8E9] text-[#166534]",
            },
            {
              label: "Upcoming Sessions",
              value: `${upcomingSessions.length}`,
              icon: CalendarDays,
              color: "bg-[#E8F1FF] text-[#3668E6]",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-[24px] bg-white border border-[#EBEAF2] p-6 shadow-[0_2px_12px_rgba(32,33,54,0.03)] hover:shadow-[0_6px_20px_rgba(114,87,232,0.08)] transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-extrabold text-[#202136] tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs font-semibold text-[#777A91] mt-1">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Main Two-Column Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Recommended Study Buddies */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 md:p-7 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-extrabold text-[#202136] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#7257E8]" />
                    Top Study Buddy Matches
                  </h2>
                  <p className="text-xs text-[#777A91] mt-0.5">
                    Matched by subjects, schedule, learning style & goals
                  </p>
                </div>
                <Link
                  href="/discover"
                  className="text-xs font-bold text-[#7257E8] hover:underline flex items-center gap-1"
                >
                  See all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {recommended.map(({ student, compatibility }) => {
                  const conn = getConnectionWith(student.id);
                  return (
                    <div
                      key={student.id}
                      className="rounded-[22px] border border-[#EBEAF2] bg-[#F8F8FC]/80 p-5 flex flex-col justify-between hover:border-[#7257E8]/40 hover:bg-white transition"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-4">
                          <Avatar
                            name={student.fullName}
                            src={student.avatarUrl}
                            size="lg"
                            online={student.isStudyingNow}
                          />
                          <Badge variant="purple">{compatibility.overall}% match</Badge>
                        </div>
                        <h3 className="font-extrabold text-sm text-[#202136]">{student.fullName}</h3>
                        <p className="text-xs text-[#777A91] truncate mt-0.5">{student.university}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {student.subjects.slice(0, 2).map((subj) => (
                            <span
                              key={subj}
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getSubjectColor(subj)}`}
                            >
                              {subj}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-[#EBEAF2]">
                        {conn?.status === "accepted" ? (
                          <Link
                            href="/messages"
                            className="w-full py-2.5 rounded-xl bg-[#DDF8E9] text-[#166534] text-xs font-bold flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Connected
                          </Link>
                        ) : conn?.status === "pending" ? (
                          <span className="w-full py-2.5 rounded-xl bg-[#EEE9FF] text-[#5E43D4] text-xs font-bold flex items-center justify-center">
                            Request Pending
                          </span>
                        ) : (
                          <button
                            onClick={() => sendConnectionRequest(student.id)}
                            className="w-full py-2.5 rounded-xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Connect
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Weekly Productivity Chart */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 md:p-7 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-extrabold text-[#202136] flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#477BFA]" />
                    Weekly Study Activity
                  </h2>
                  <p className="text-xs text-[#777A91] mt-0.5">
                    <strong className="text-[#202136]">{weeklyTotal.toFixed(1)} hours</strong> logged this week
                  </p>
                </div>
                <Badge variant="blue">Target: {currentUser.dailyStudyTargetHours}h/day</Badge>
              </div>
              <div className="grid grid-cols-7 gap-4 items-end h-52 pt-4">
                {currentUser.weeklyStudyHours.map((hours, i) => {
                  const pct = Math.max(10, Math.round((hours / maxWeekly) * 100));
                  const hitTarget = hours >= currentUser.dailyStudyTargetHours;
                  return (
                    <div key={WEEK_LABELS[i]} className="flex flex-col items-center gap-2.5 h-full justify-end">
                      <span className="text-xs font-bold text-[#777A91]">{hours}h</span>
                      <div className="w-full max-w-[44px] bg-[#F3F2F8] rounded-2xl h-full flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-2xl transition-all duration-500 ${
                            hitTarget
                              ? "bg-gradient-to-t from-[#7257E8] to-[#9B85FF]"
                              : "bg-gradient-to-t from-[#477BFA] to-[#87A8FF]"
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#202136]">{WEEK_LABELS[i]}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Active Goals */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 md:p-7 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-extrabold text-[#202136] flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-600" />
                  Active Study Goals
                </h2>
                <Link href="/goals" className="text-xs font-bold text-[#7257E8] hover:underline">
                  Manage all
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {activeGoals.map((goal) => {
                  const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                  return (
                    <div key={goal.id} className="p-4 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2]">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <p className="text-sm font-bold text-[#202136] truncate">{goal.title}</p>
                        <span className="text-xs font-bold text-[#7257E8] shrink-0">
                          {goal.currentValue}/{goal.targetValue} {goal.unit}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#EBEAF2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7257E8] to-[#477BFA] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {activeGoals.length === 0 && (
                  <p className="sm:col-span-2 text-sm text-[#777A91] text-center py-4">
                    All caught up! Create a new goal to keep momentum.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Studying Now */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-[#202136] flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  Studying Now
                </h2>
                <Badge variant="mint">{studyingNow.length} live</Badge>
              </div>
              <div className="space-y-3">
                {studyingNow.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#F8F8FC] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={student.fullName} size="sm" online />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#202136] truncate">{student.fullName}</p>
                        <p className="text-xs text-[#777A91] truncate">
                          {student.studyingSubject || student.subjects[0]}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/focus"
                      className="px-3 py-1.5 rounded-xl bg-[#EEE9FF] text-[#5E43D4] text-xs font-bold hover:bg-[#E1D8FF] transition shrink-0"
                    >
                      Join
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Upcoming Sessions */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-[#202136]">Upcoming Sessions</h2>
                <Link href="/sessions" className="text-xs font-bold text-[#7257E8] hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {upcomingSessions.map((session) => (
                  <Link
                    key={session.id}
                    href="/sessions"
                    className="block p-4 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2] hover:border-[#477BFA]/40 transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-bold text-[#477BFA]">
                        {formatSessionDate(session.date)} • {session.startTime}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getSubjectColor(session.subject)}`}>
                        {session.subject}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#202136]">{session.title}</p>
                    <p className="text-xs text-[#777A91] mt-1 capitalize">
                      {session.format} • {Object.keys(session.participants).length} invited
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Active Study Groups */}
            <section className="rounded-[26px] bg-white border border-[#EBEAF2] p-6 shadow-[0_2px_12px_rgba(32,33,54,0.03)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-[#202136] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#7257E8]" />
                  My Groups
                </h2>
                <Link href="/groups" className="text-xs font-bold text-[#7257E8] hover:underline">
                  Browse
                </Link>
              </div>
              <div className="space-y-2.5">
                {myGroups.map((group) => (
                  <Link
                    key={group.id}
                    href={`/groups/${group.id}`}
                    className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[#F8F8FC] transition"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${group.coverGradient} shrink-0`} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#202136] truncate">{group.name}</p>
                      <p className="text-xs text-[#777A91]">{group.memberIds.length} members</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
