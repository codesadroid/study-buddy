"use client";

import { useState } from "react";
import { Save, GraduationCap, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { SUBJECT_OPTIONS } from "@/types";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { currentUser, updateCurrentUser, showToast } = useStudyBuddy();

  const [fullName, setFullName] = useState(currentUser?.fullName || "");
  const [university, setUniversity] = useState(currentUser?.university || "");
  const [stream, setStream] = useState(currentUser?.stream || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [subjects, setSubjects] = useState<string[]>(currentUser?.subjects || []);
  const [dailyTarget, setDailyTarget] = useState(currentUser?.dailyStudyTargetHours || 3);

  if (!currentUser) return null;

  const toggleSubject = (s: string) => {
    setSubjects((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCurrentUser({
      fullName: fullName.trim() || currentUser.fullName,
      university: university.trim(),
      stream: stream.trim(),
      bio: bio.trim(),
      subjects,
      dailyStudyTargetHours: dailyTarget,
    });
    showToast("Profile updated!", "Your compatibility matches will reflect these changes.", "success");
  };

  return (
    <AppShell>
      <div className="max-w-3xl">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136] mb-6">Your Profile</h1>

        <div className="rounded-[28px] bg-white border border-[#EBEAF2] p-6 md:p-8 shadow-[0_2px_12px_rgba(32,33,54,0.04)]">
          <div className="flex flex-wrap items-center gap-4 pb-6 mb-6 border-b border-[#EBEAF2]">
            <Avatar name={currentUser.fullName} size="xl" online={currentUser.isStudyingNow} />
            <div>
              <h2 className="text-xl font-extrabold text-[#202136]">{currentUser.fullName}</h2>
              <p className="text-sm text-[#777A91] flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                {currentUser.university} • {currentUser.academicLevel}
              </p>
              <div className="flex gap-2 mt-2">
                <Badge variant="purple">{currentUser.learningStyle}</Badge>
                <Badge variant="blue" className="capitalize">{currentUser.studyFormat}</Badge>
                <Badge variant="sunny">
                  <Clock className="w-3 h-3" /> {currentUser.dailyStudyTargetHours}h/day
                </Badge>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">University</label>
                <input
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Major / Stream</label>
              <input
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">Subjects</label>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_OPTIONS.map((s) => {
                  const active = subjects.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSubject(s)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer",
                        active
                          ? "bg-[#7257E8] border-[#7257E8] text-white"
                          : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Daily Study Target: <span className="text-[#7257E8]">{dailyTarget} hours</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value))}
                className="w-full accent-[#7257E8]"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
