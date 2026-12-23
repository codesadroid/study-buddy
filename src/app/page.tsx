"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Users,
  Timer,
  Flame,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  Brain,
  MessageCircle,
  Radio,
} from "lucide-react";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";

export default function LandingPage() {
  const router = useRouter();
  const { loginWithDemo, currentUser } = useStudyBuddy();

  const handleTryDemo = () => {
    loginWithDemo();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC] text-[#202136]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-[#EBEAF2]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#7257E8] to-[#477BFA] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Study<span className="text-[#7257E8]">Buddy</span>
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-full bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-semibold transition flex items-center gap-1.5"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full text-sm font-semibold text-[#777A91] hover:text-[#202136] transition"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-semibold shadow-sm transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EEE9FF] text-[#7257E8] px-3.5 py-1.5 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Made for students, by builders
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Find Your Perfect{" "}
              <span className="text-[#7257E8]">Study Partner</span>
            </h1>
            <p className="text-lg text-[#777A91] max-w-xl leading-relaxed">
              Match with compatible students by subject and schedule, join live Pomodoro focus rooms, crush shared goals, and turn solo studying into a streak you actually enjoy.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={handleTryDemo}
                className="px-6 py-3.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold shadow-[0_8px_20px_rgba(114,87,232,0.28)] transition flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Try Interactive Demo
              </button>
              <Link
                href="/signup"
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-[#EEE9FF]/50 border border-[#EBEAF2] text-[#202136] font-bold transition flex items-center gap-2"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-[#777A91] font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Smart compatibility matching
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Live Pomodoro rooms
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100% free MVP
              </span>
            </div>
          </div>

          {/* Hero Interactive Preview Card */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-[28px] bg-white border border-[#EBEAF2] p-6 shadow-[0_16px_48px_rgba(32,33,54,0.08)] space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Studying Now • 3 Buddies Live
                  </span>
                </div>
                <Badge variant="purple">94% Match</Badge>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2]">
                <Avatar name="Maya Patel" size="lg" online />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#202136]">Maya Patel</p>
                  <p className="text-xs text-[#777A91]">Stanford University • Computer Science</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <Badge variant="blue">Algorithms</Badge>
                    <Badge variant="purple">Programming</Badge>
                    <Badge variant="mint">Practice-heavy</Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#EEE9FF] p-3.5 text-center">
                  <Timer className="w-5 h-5 text-[#7257E8] mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-[#202136]">18:24</p>
                  <p className="text-[11px] font-semibold text-[#5E43D4]">Focus Room</p>
                </div>
                <div className="rounded-2xl bg-[#FFF0B8] p-3.5 text-center">
                  <Flame className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-[#202136]">12 Days</p>
                  <p className="text-[11px] font-semibold text-[#854D0E]">Active Streak</p>
                </div>
                <div className="rounded-2xl bg-[#DDF8E9] p-3.5 text-center">
                  <Users className="w-5 h-5 text-emerald-700 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-[#202136]">4 Groups</p>
                  <p className="text-[11px] font-semibold text-[#166534]">Accountable</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#E8F1FF] p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#3668E6]">Tonight • 7:00 PM</p>
                  <p className="text-sm font-bold text-[#202136]">Dynamic Programming Sprint</p>
                </div>
                <button
                  onClick={handleTryDemo}
                  className="px-3.5 py-2 rounded-xl bg-[#477BFA] text-white text-xs font-bold hover:bg-[#3668E6] transition cursor-pointer"
                >
                  Join Room
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="blue" className="mb-3">Everything You Need</Badge>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Built for how students actually study
          </h2>
          <p className="text-[#777A91] mt-3">
            No cluttered corporate dashboards. Just friendly tools that keep you focused, connected, and consistent.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Brain,
              title: "Smart Compatibility Engine",
              desc: "Transparent 0–100 score based on subjects (35%), availability (25%), learning style (20%), interests (10%), and goals (10%).",
              color: "bg-[#EEE9FF] text-[#7257E8]",
            },
            {
              icon: Timer,
              title: "Synchronized Focus Rooms",
              desc: "Join public or private Pomodoro rooms with timestamp-synced countdown timers, rounds tracking, and live participants.",
              color: "bg-[#E8F1FF] text-[#477BFA]",
            },
            {
              icon: Radio,
              title: "Find a Study Partner Now",
              desc: "Toggle 'I'm studying now' to discover students online this instant and jump straight into a session.",
              color: "bg-[#DDF8E9] text-[#166534]",
            },
            {
              icon: Users,
              title: "Public & Private Groups",
              desc: "Create subject communities with discussion threads, member lists, and easy invites for your study crew.",
              color: "bg-[#FFF0B8] text-[#854D0E]",
            },
            {
              icon: CalendarDays,
              title: "Time-Zone Aware Scheduling",
              desc: "Schedule study sessions with buddies or groups, handle RSVPs cleanly, and track upcoming vs past sessions.",
              color: "bg-[#FFE8E8] text-[#B91C1C]",
            },
            {
              icon: MessageCircle,
              title: "Goals, Streaks & Chat",
              desc: "Message connected buddies, set shared deadlines, log daily study targets, and unlock achievement badges.",
              color: "bg-[#EEE9FF] text-[#7257E8]",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-[24px] bg-white border border-[#EBEAF2] p-6 shadow-[0_2px_12px_rgba(32,33,54,0.04)] hover:shadow-[0_8px_24px_rgba(114,87,232,0.1)] hover:-translate-y-0.5 transition"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${f.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#202136] mb-2">{f.title}</h3>
                <p className="text-sm text-[#777A91] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-20">
        <div className="rounded-[28px] bg-gradient-to-r from-[#7257E8] to-[#477BFA] p-8 md:p-12 text-white text-center shadow-[0_16px_40px_rgba(114,87,232,0.25)]">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">
            Ready to study smarter together?
          </h2>
          <p className="text-white/85 max-w-xl mx-auto mb-7">
            Jump straight into the interactive demo with no setup required, or sign up with your email to build your study profile.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={handleTryDemo}
              className="px-6 py-3.5 rounded-2xl bg-white text-[#7257E8] font-bold hover:bg-[#EEE9FF] transition cursor-pointer"
            >
              Launch Demo Mode
            </button>
            <Link
              href="/signup"
              className="px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold transition"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#EBEAF2] bg-white py-6 px-4 text-center text-xs text-[#777A91]">
        StudyBuddy MVP • Built with Next.js, Tailwind CSS, Firebase & optional OpenAI recommendations.
      </footer>
    </div>
  );
}
