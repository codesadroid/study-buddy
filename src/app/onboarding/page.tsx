"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import {
  ACADEMIC_LEVELS,
  DAYS_OF_WEEK,
  INTEREST_OPTIONS,
  LEARNING_STYLES,
  SUBJECT_OPTIONS,
  TIME_SLOTS,
  type AcademicLevel,
  type DayOfWeek,
  type LearningStyle,
  type StudyFormat,
  type StudyPreference,
  type TimeSlot,
} from "@/types";
import { cn, getUserTimeZone } from "@/lib/utils";

const STEPS = [
  "Basic Info",
  "Subjects",
  "Interests",
  "Preferences",
  "Availability",
  "Study Goals",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, updateCurrentUser, showToast } = useStudyBuddy();
  const [step, setStep] = useState(0);

  const [fullName, setFullName] = useState(currentUser?.fullName || "");
  const [university, setUniversity] = useState(currentUser?.university || "");
  const [academicLevel, setAcademicLevel] = useState<AcademicLevel>(
    currentUser?.academicLevel || "Undergraduate"
  );
  const [stream, setStream] = useState(currentUser?.stream || "");
  const [bio, setBio] = useState(currentUser?.bio || "");

  const [subjects, setSubjects] = useState<string[]>(
    currentUser?.subjects?.length ? currentUser.subjects : ["Computer Science", "Mathematics"]
  );
  const [customSubject, setCustomSubject] = useState("");
  const [interests, setInterests] = useState<string[]>(
    currentUser?.interests?.length ? currentUser.interests : ["Problem solving"]
  );
  const [studyPreference, setStudyPreference] = useState<StudyPreference>(
    currentUser?.studyPreference || "both"
  );
  const [studyFormat, setStudyFormat] = useState<StudyFormat>(
    currentUser?.studyFormat || "online"
  );
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(
    currentUser?.learningStyle || "Practice-heavy"
  );
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(
    currentUser?.sessionDurationMinutes || 50
  );
  const [availableDays, setAvailableDays] = useState<DayOfWeek[]>(
    currentUser?.availableDays?.length ? currentUser.availableDays : ["Mon", "Wed", "Fri"]
  );
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>(
    currentUser?.availableTimeSlots?.length ? currentUser.availableTimeSlots : ["Evening"]
  );
  const [timeZone, setTimeZone] = useState(currentUser?.timeZone || getUserTimeZone());
  const [goalText, setGoalText] = useState(
    currentUser?.academicGoals?.join("\n") || "Ace upcoming midterms\nBuild a consistent daily study habit"
  );
  const [dailyStudyTargetHours, setDailyStudyTargetHours] = useState(
    currentUser?.dailyStudyTargetHours || 3
  );
  const [priorities, setPriorities] = useState(
    currentUser?.priorities || "Staying consistent with focus sessions"
  );

  const toggleItem = <T extends string>(list: T[], setList: (v: T[]) => void, item: T) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (trimmed && !subjects.includes(trimmed)) {
      setSubjects([...subjects, trimmed]);
      setCustomSubject("");
    }
  };

  const handleFinish = async () => {
    await updateCurrentUser({
      fullName: fullName.trim() || "Student",
      university: university.trim() || "Independent",
      academicLevel,
      stream: stream.trim() || "General Studies",
      bio: bio.trim(),
      subjects,
      interests,
      studyPreference,
      studyFormat,
      learningStyle,
      sessionDurationMinutes,
      availableDays,
      availableTimeSlots,
      timeZone,
      academicGoals: goalText
        .split("\n")
        .map((g) => g.trim())
        .filter(Boolean),
      dailyStudyTargetHours,
      priorities: priorities.trim(),
      onboardingCompleted: true,
    });
    showToast("You're all set! 🎉", "Welcome to your personalized StudyBuddy dashboard.", "success");
    router.push("/dashboard");
  };

  const progressPercent = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#F8F8FC] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#7257E8] to-[#477BFA] flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg text-[#202136]">StudyBuddy Setup</span>
          </div>
          <span className="text-xs font-bold text-[#7257E8] bg-[#EEE9FF] px-3 py-1 rounded-full">
            Step {step + 1} of {STEPS.length} • {STEPS[step]}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full rounded-full bg-[#EBEAF2] mb-6 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#7257E8] to-[#477BFA] rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="rounded-[28px] bg-white border border-[#EBEAF2] p-6 md:p-8 shadow-[0_10px_32px_rgba(32,33,54,0.05)]">
          {step === 0 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-[#202136]">Tell us about yourself</h1>
              <p className="text-sm text-[#777A91]">This helps potential study buddies get to know you.</p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold mb-1.5">Full Name</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">University / School</label>
                  <input
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g. Stanford University"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5">Academic Level</label>
                  <select
                    value={academicLevel}
                    onChange={(e) => setAcademicLevel(e.target.value as AcademicLevel)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                  >
                    {ACADEMIC_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">Major / Stream</label>
                  <input
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5">Short Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share what you're studying and what kind of study partner you're looking for..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-[#202136]">What subjects are you studying?</h1>
              <p className="text-sm text-[#777A91]">Select all that apply. Subject overlap counts for 35% of your match score.</p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {SUBJECT_OPTIONS.map((subj) => {
                  const selected = subjects.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => toggleItem(subjects, setSubjects, subj)}
                      className={cn(
                        "px-4 py-2 rounded-2xl text-sm font-semibold border transition cursor-pointer flex items-center gap-1.5",
                        selected
                          ? "bg-[#7257E8] border-[#7257E8] text-white"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#202136] hover:border-[#7257E8]"
                      )}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      {subj}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomSubject())}
                  placeholder="Add custom subject..."
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSubject}
                  className="px-4 py-2.5 rounded-2xl bg-[#EEE9FF] text-[#5E43D4] text-sm font-bold hover:bg-[#E1D8FF] transition cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-[#202136]">Skills & Interests</h1>
              <p className="text-sm text-[#777A91]">Pick what excites you so we can pair you with like-minded learners.</p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {INTEREST_OPTIONS.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, item)}
                      className={cn(
                        "px-4 py-2 rounded-2xl text-sm font-semibold border transition cursor-pointer flex items-center gap-1.5",
                        selected
                          ? "bg-[#477BFA] border-[#477BFA] text-white"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#202136] hover:border-[#477BFA]"
                      )}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h1 className="text-2xl font-extrabold text-[#202136]">Study Preferences</h1>
              <div>
                <label className="block text-xs font-bold mb-2">Group Preference</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(["individual", "group", "both"] as StudyPreference[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setStudyPreference(p)}
                      className={cn(
                        "py-2.5 rounded-2xl border text-sm font-semibold capitalize transition cursor-pointer",
                        studyPreference === p
                          ? "bg-[#EEE9FF] border-[#7257E8] text-[#7257E8]"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-2">Study Format</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(["online", "in-person", "hybrid"] as StudyFormat[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStudyFormat(f)}
                      className={cn(
                        "py-2.5 rounded-2xl border text-sm font-semibold capitalize transition cursor-pointer",
                        studyFormat === f
                          ? "bg-[#E8F1FF] border-[#477BFA] text-[#3668E6]"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-2">Learning Style</label>
                <div className="flex flex-wrap gap-2">
                  {LEARNING_STYLES.map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setLearningStyle(style)}
                      className={cn(
                        "px-3.5 py-2 rounded-2xl border text-sm font-semibold transition cursor-pointer",
                        learningStyle === style
                          ? "bg-[#DDF8E9] border-emerald-400 text-[#166534]"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                      )}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Preferred Session Duration: <span className="text-[#7257E8]">{sessionDurationMinutes} min</span>
                </label>
                <input
                  type="range"
                  min={25}
                  max={90}
                  step={5}
                  value={sessionDurationMinutes}
                  onChange={(e) => setSessionDurationMinutes(Number(e.target.value))}
                  className="w-full accent-[#7257E8]"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h1 className="text-2xl font-extrabold text-[#202136]">When are you free?</h1>
              <div>
                <label className="block text-xs font-bold mb-2">Preferred Days</label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const active = availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleItem(availableDays, setAvailableDays, day)}
                        className={cn(
                          "py-2.5 rounded-2xl border text-sm font-bold transition cursor-pointer",
                          active
                            ? "bg-[#7257E8] border-[#7257E8] text-white"
                            : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-2">Time Slots</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = availableTimeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleItem(availableTimeSlots, setAvailableTimeSlots, slot)}
                        className={cn(
                          "py-3 rounded-2xl border text-sm font-semibold transition cursor-pointer",
                          active
                            ? "bg-[#EEE9FF] border-[#7257E8] text-[#5E43D4]"
                            : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Time Zone</label>
                <input
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold text-[#202136]">Set your study goals</h1>
              <div>
                <label className="block text-xs font-bold mb-1.5">Academic Goals (one per line)</label>
                <textarea
                  rows={4}
                  value={goalText}
                  onChange={(e) => setGoalText(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Daily Study Target: <span className="text-[#7257E8]">{dailyStudyTargetHours} hours/day</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={dailyStudyTargetHours}
                  onChange={(e) => setDailyStudyTargetHours(Number(e.target.value))}
                  className="w-full accent-[#7257E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5">Current Priorities</label>
                <input
                  value={priorities}
                  onChange={(e) => setPriorities(e.target.value)}
                  placeholder="e.g. Midterm prep and daily Pomodoro blocks"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-8 mt-6 border-t border-[#EBEAF2]">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2.5 rounded-2xl text-sm font-bold text-[#777A91] hover:bg-[#F8F8FC] disabled:opacity-30 flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-6 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#7257E8] to-[#477BFA] text-white text-sm font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                Finish Setup <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
