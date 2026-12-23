"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  UserPlus,
  Check,
  X,
  MessageCircle,
  Clock,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { calculateCompatibility } from "@/lib/compatibility";
import { getSubjectColor } from "@/lib/utils";
import {
  LEARNING_STYLES,
  SUBJECT_OPTIONS,
  TIME_SLOTS,
  type CompatibilityBreakdown,
  type StudentProfile,
} from "@/types";

export default function DiscoverPage() {
  const router = useRouter();
  const {
    currentUser,
    students,
    connections,
    getConnectionWith,
    sendConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
    cancelOrRemoveConnection,
    getOrCreateConversation,
  } = useStudyBuddy();

  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [styleFilter, setStyleFilter] = useState("All");
  const [slotFilter, setSlotFilter] = useState("All");
  const [formatFilter, setFormatFilter] = useState("All");
  const [tab, setTab] = useState<"discover" | "requests" | "connections">("discover");
  const [selected, setSelected] = useState<{
    student: StudentProfile;
    compatibility: CompatibilityBreakdown;
  } | null>(null);

  const enriched = useMemo(() => {
    if (!currentUser) return [];
    return students
      .map((student) => ({
        student,
        compatibility: calculateCompatibility(currentUser, student),
      }))
      .sort((a, b) => b.compatibility.overall - a.compatibility.overall);
  }, [currentUser, students]);

  if (!currentUser) return null;

  const filtered = enriched.filter(({ student }) => {
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = `${student.fullName} ${student.university} ${student.stream} ${student.subjects.join(" ")} ${student.interests.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (subjectFilter !== "All" && !student.subjects.includes(subjectFilter)) return false;
    if (styleFilter !== "All" && student.learningStyle !== styleFilter) return false;
    if (slotFilter !== "All" && !student.availableTimeSlots.includes(slotFilter as never)) return false;
    if (formatFilter !== "All" && student.studyFormat !== formatFilter) return false;
    return true;
  });

  const incomingRequests = connections.filter(
    (c) => c.toUserId === currentUser.id && c.status === "pending"
  );
  const outgoingRequests = connections.filter(
    (c) => c.fromUserId === currentUser.id && c.status === "pending"
  );
  const acceptedConnections = connections.filter((c) => c.status === "accepted");

  const startChat = (studentId: string) => {
    const conv = getOrCreateConversation(studentId);
    router.push(`/messages/${conv.id}`);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">
            Discover Study Buddies
          </h1>
          <p className="text-sm text-[#777A91] mt-1">
            Ranked by your transparent compatibility score (subjects, availability, learning style, interests & goals).
          </p>
        </div>
        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#EBEAF2] self-start">
          {[
            { id: "discover", label: "Explore" },
            {
              id: "requests",
              label: `Requests${incomingRequests.length ? ` (${incomingRequests.length})` : ""}`,
            },
            { id: "connections", label: `Buddies (${acceptedConnections.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#7257E8] text-white"
                  : "text-[#777A91] hover:text-[#202136]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "discover" && (
        <>
          {/* Search & Filters */}
          <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-4 md:p-5 mb-6 shadow-[0_2px_12px_rgba(32,33,54,0.04)] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#777A91] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, university, subject, or interest..."
                className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] focus:bg-white focus:border-[#7257E8] focus:outline-none text-sm"
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs font-semibold focus:outline-none focus:border-[#7257E8]"
              >
                <option value="All">All Subjects</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs font-semibold focus:outline-none focus:border-[#7257E8]"
              >
                <option value="All">Any Availability</option>
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={styleFilter}
                onChange={(e) => setStyleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs font-semibold focus:outline-none focus:border-[#7257E8]"
              >
                <option value="All">All Learning Styles</option>
                {LEARNING_STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs font-semibold focus:outline-none focus:border-[#7257E8]"
              >
                <option value="All">All Formats</option>
                <option value="online">Online</option>
                <option value="in-person">In-Person</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          {/* Results Grid */}
          {filtered.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-12 text-center">
              <Filter className="w-8 h-8 text-[#777A91] mx-auto mb-2" />
              <p className="font-bold text-[#202136]">No students match those filters</p>
              <p className="text-sm text-[#777A91] mt-1">Try broadening your search or clearing filters.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(({ student, compatibility }) => {
                const conn = getConnectionWith(student.id);
                return (
                  <div
                    key={student.id}
                    className="rounded-[24px] bg-white border border-[#EBEAF2] p-5 shadow-[0_2px_12px_rgba(32,33,54,0.04)] hover:shadow-[0_8px_24px_rgba(114,87,232,0.1)] transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={student.fullName} size="lg" online={student.isStudyingNow} />
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-[#202136] truncate">{student.fullName}</h3>
                            <p className="text-xs text-[#777A91] flex items-center gap-1 truncate">
                              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                              {student.university}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelected({ student, compatibility })}
                          className="shrink-0 px-2.5 py-1 rounded-full bg-[#EEE9FF] text-[#5E43D4] text-xs font-extrabold hover:bg-[#E1D8FF] transition cursor-pointer"
                          title="View compatibility breakdown"
                        >
                          {compatibility.overall}%
                        </button>
                      </div>

                      <p className="text-xs text-[#777A91] line-clamp-2 mb-3">{student.bio}</p>

                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {student.subjects.map((subj) => (
                          <span
                            key={subj}
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getSubjectColor(subj)}`}
                          >
                            {subj}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 text-[11px] font-semibold text-[#777A91] mb-4">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {student.availableTimeSlots.join(", ")}
                        </span>
                        <span className="capitalize">• {student.studyFormat}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#EBEAF2]">
                      <button
                        onClick={() => setSelected({ student, compatibility })}
                        className="flex-1 py-2 rounded-xl border border-[#EBEAF2] text-xs font-bold text-[#202136] hover:bg-[#F8F8FC] transition cursor-pointer"
                      >
                        Match Details
                      </button>
                      {conn?.status === "accepted" ? (
                        <button
                          onClick={() => startChat(student.id)}
                          className="flex-1 py-2 rounded-xl bg-[#DDF8E9] text-[#166534] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Message
                        </button>
                      ) : conn?.status === "pending" ? (
                        <span className="flex-1 py-2 rounded-xl bg-[#EEE9FF] text-[#5E43D4] text-xs font-bold text-center">
                          Pending
                        </span>
                      ) : (
                        <button
                          onClick={() => sendConnectionRequest(student.id)}
                          className="flex-1 py-2 rounded-xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" /> Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "requests" && (
        <div className="space-y-6">
          <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-6">
            <h2 className="text-lg font-extrabold mb-4">Incoming Requests</h2>
            {incomingRequests.length === 0 ? (
              <p className="text-sm text-[#777A91]">No pending incoming requests right now.</p>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((c) => {
                  const s = students.find((st) => st.id === c.fromUserId);
                  if (!s) return null;
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2]"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={s.fullName} size="md" online={s.isStudyingNow} />
                        <div>
                          <p className="font-bold text-sm text-[#202136]">{s.fullName}</p>
                          <p className="text-xs text-[#777A91]">{s.university} • {s.stream}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => acceptConnectionRequest(c.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#7257E8] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => rejectConnectionRequest(c.id)}
                          className="px-3.5 py-2 rounded-xl bg-white border border-[#EBEAF2] text-[#777A91] text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-6">
            <h2 className="text-lg font-extrabold mb-4">Sent Requests</h2>
            {outgoingRequests.length === 0 ? (
              <p className="text-sm text-[#777A91]">You haven&apos;t sent any pending requests.</p>
            ) : (
              <div className="space-y-3">
                {outgoingRequests.map((c) => {
                  const s = students.find((st) => st.id === c.toUserId);
                  if (!s) return null;
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2]"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={s.fullName} size="md" />
                        <div>
                          <p className="font-bold text-sm">{s.fullName}</p>
                          <p className="text-xs text-[#777A91]">{s.university}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => cancelOrRemoveConnection(c.id)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#EBEAF2] text-xs font-bold text-[#777A91] hover:text-rose-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "connections" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {acceptedConnections.map((c) => {
            const otherId = c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId;
            const s = students.find((st) => st.id === otherId);
            if (!s) return null;
            return (
              <div
                key={c.id}
                className="rounded-[24px] bg-white border border-[#EBEAF2] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={s.fullName} size="lg" online={s.isStudyingNow} />
                  <div className="min-w-0">
                    <p className="font-bold text-[#202136] truncate">{s.fullName}</p>
                    <p className="text-xs text-[#777A91] truncate">{s.university}</p>
                    {s.isStudyingNow && <Badge variant="mint" className="mt-1">Studying now</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startChat(s.id)}
                    className="flex-1 py-2 rounded-xl bg-[#7257E8] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Chat
                  </button>
                  <button
                    onClick={() => cancelOrRemoveConnection(c.id)}
                    className="px-3 py-2 rounded-xl border border-[#EBEAF2] text-xs font-bold text-[#777A91] hover:text-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compatibility Breakdown Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.student.fullName || ""}
        description={
          selected ? `${selected.student.university} • ${selected.student.stream}` : ""
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#EEE9FF]">
              <div>
                <p className="text-xs font-bold text-[#5E43D4] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Compatibility Score
                </p>
                <p className="text-xs text-[#5E43D4]/80 mt-0.5">{selected.compatibility.explanation}</p>
              </div>
              <span className="text-3xl font-extrabold text-[#7257E8]">
                {selected.compatibility.overall}%
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: "Subject Overlap (35%)", score: selected.compatibility.subjectScore },
                { label: "Availability Match (25%)", score: selected.compatibility.availabilityScore },
                { label: "Learning Style (20%)", score: selected.compatibility.learningStyleScore },
                { label: "Shared Interests (10%)", score: selected.compatibility.interestsScore },
                { label: "Goal Similarity (10%)", score: selected.compatibility.goalScore },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#202136]">{row.label}</span>
                    <span className="text-[#7257E8]">{row.score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EBEAF2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7257E8] to-[#477BFA]"
                      style={{ width: `${row.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selected.compatibility.sharedSubjects.map((s) => (
                <Badge key={s} variant="purple">Shared: {s}</Badge>
              ))}
              {selected.compatibility.sharedInterests.map((i) => (
                <Badge key={i} variant="blue">{i}</Badge>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
