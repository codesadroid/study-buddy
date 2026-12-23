"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, Plus, Check, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatSessionDate, getSubjectColor } from "@/lib/utils";
import { SUBJECT_OPTIONS, type StudyFormat } from "@/types";

export default function SessionsPage() {
  const { currentUser, students, sessions, createSession, rsvpSession } = useStudyBuddy();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const [today, setToday] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const t = new Date().toISOString().split("T")[0];
    setToday(t);
    setDate(t);
  }, []);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState<string>("Computer Science");
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("20:00");
  const [format, setFormat] = useState<StudyFormat>("online");
  const [locationOrLink, setLocationOrLink] = useState("https://studybuddy.app/focus/room-dsa");
  const [inviteeIds, setInviteeIds] = useState<string[]>([]);

  if (!currentUser) return null;

  const list = sessions
    .filter((s) => (tab === "upcoming" ? s.date >= today : s.date < today))
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createSession(
      {
        title: title.trim(),
        description: description.trim() || "Focused collaborative study session.",
        subject,
        date,
        startTime,
        endTime,
        timeZone: currentUser.timeZone,
        format,
        locationOrLink: locationOrLink.trim() || "StudyBuddy Focus Room",
      },
      inviteeIds
    );
    setTitle("");
    setDescription("");
    setInviteeIds([]);
    setOpen(false);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">Study Sessions</h1>
          <p className="text-sm text-[#777A91] mt-1">
            Displaying times in your configured zone: <strong>{currentUser.timeZone}</strong>
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold flex items-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule Session
        </button>
      </div>

      <div className="inline-flex p-1 rounded-2xl bg-white border border-[#EBEAF2] mb-6">
        {(["upcoming", "past"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
              tab === t ? "bg-[#7257E8] text-white" : "text-[#777A91]"
            }`}
          >
            {t} Sessions
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {list.length === 0 ? (
          <div className="md:col-span-2 rounded-[24px] bg-white border border-[#EBEAF2] p-12 text-center">
            <CalendarDays className="w-8 h-8 text-[#777A91] mx-auto mb-2" />
            <p className="font-bold text-[#202136]">No {tab} sessions</p>
            <p className="text-sm text-[#777A91] mt-1">Schedule a session to lock in study time with your buddies.</p>
          </div>
        ) : (
          list.map((s) => {
            const myStatus = s.participants[currentUser.id];
            return (
              <div
                key={s.id}
                className="rounded-[24px] bg-white border border-[#EBEAF2] p-5 shadow-[0_2px_12px_rgba(32,33,54,0.04)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getSubjectColor(s.subject)}`}>
                      {s.subject}
                    </span>
                    <Badge variant={myStatus === "accepted" ? "mint" : myStatus === "declined" ? "coral" : "sunny"}>
                      {myStatus || "invited"}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#202136]">{s.title}</h3>
                  <p className="text-xs text-[#777A91] mt-1">{s.description}</p>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#777A91] mt-4">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-[#7257E8]" />
                      {formatSessionDate(s.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#477BFA]" />
                      {s.startTime} – {s.endTime}
                    </span>
                    <span className="flex items-center gap-1 capitalize">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {s.format}
                    </span>
                  </div>
                </div>
                {tab === "upcoming" && (
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#EBEAF2]">
                    <button
                      onClick={() => rsvpSession(s.id, "accepted")}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        myStatus === "accepted"
                          ? "bg-[#DDF8E9] text-[#166534]"
                          : "bg-[#7257E8] text-white"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" /> {myStatus === "accepted" ? "Going" : "Accept"}
                    </button>
                    <button
                      onClick={() => rsvpSession(s.id, "declined")}
                      className="px-4 py-2 rounded-xl border border-[#EBEAF2] text-xs font-bold text-[#777A91] hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule a Study Session">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Session title (e.g. Calculus Midterm Prep)"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will you cover?"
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
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as StudyFormat)}
              className="px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
            >
              <option value="online">Online</option>
              <option value="in-person">In-Person</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs" />
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs" />
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-3 py-2 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-xs" />
          </div>
          <input
            value={locationOrLink}
            onChange={(e) => setLocationOrLink(e.target.value)}
            placeholder="Location or meeting link"
            className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
          />
          <div>
            <p className="text-xs font-bold mb-1.5">Invite Buddies</p>
            <div className="flex flex-wrap gap-1.5">
              {students.map((st) => {
                const picked = inviteeIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      setInviteeIds(
                        picked ? inviteeIds.filter((i) => i !== st.id) : [...inviteeIds, st.id]
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                      picked
                        ? "bg-[#7257E8] border-[#7257E8] text-white"
                        : "bg-[#F8F8FC] border-[#EBEAF2] text-[#777A91]"
                    }`}
                  >
                    {st.fullName}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl bg-[#7257E8] text-white font-bold text-sm cursor-pointer">
            Create Session
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
