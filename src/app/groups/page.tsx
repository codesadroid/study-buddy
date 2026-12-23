"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Users, Lock, Globe, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { SUBJECT_OPTIONS, type GroupPrivacy } from "@/types";

const GRADIENTS = [
  "from-[#7257E8] to-[#477BFA]",
  "from-[#477BFA] to-[#63C5DA]",
  "from-[#34D399] to-[#477BFA]",
  "from-[#FF8E8E] to-[#7257E8]",
];

export default function GroupsPage() {
  const { currentUser, groups, createGroup, joinGroup } = useStudyBuddy();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [newSubject, setNewSubject] = useState<string>("Computer Science");
  const [privacy, setPrivacy] = useState<GroupPrivacy>("public");

  if (!currentUser) return null;

  const filtered = groups.filter((g) => {
    if (tab === "mine" && !g.memberIds.includes(currentUser.id)) return false;
    if (subject !== "All" && g.subject !== subject) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      if (!`${g.name} ${g.description} ${g.subject}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createGroup({
      name: name.trim(),
      description: description.trim() || "Collaborative study group",
      subject: newSubject,
      privacy,
      coverGradient: GRADIENTS[groups.length % GRADIENTS.length],
      tags: [newSubject],
    });
    setName("");
    setDescription("");
    setOpen(false);
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">Study Groups</h1>
          <p className="text-sm text-[#777A91] mt-1">
            Learn together in public or private communities built around your subjects.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-sm font-bold flex items-center gap-1.5 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Group
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#EBEAF2] self-start">
          {(["all", "mine"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                tab === t ? "bg-[#7257E8] text-white" : "text-[#777A91]"
              }`}
            >
              {t === "all" ? "Discover Groups" : "My Groups"}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#777A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search study groups..."
            className="w-full pl-10 pr-4 py-2 rounded-2xl border border-[#EBEAF2] bg-white text-sm focus:outline-none focus:border-[#7257E8]"
          />
        </div>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="px-3.5 py-2 rounded-2xl border border-[#EBEAF2] bg-white text-xs font-bold focus:outline-none focus:border-[#7257E8]"
        >
          <option value="All">All Subjects</option>
          {SUBJECT_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((group) => {
          const isMember = group.memberIds.includes(currentUser.id);
          const isPending = group.pendingRequestIds.includes(currentUser.id);
          return (
            <div
              key={group.id}
              className="rounded-[24px] bg-white border border-[#EBEAF2] overflow-hidden shadow-[0_2px_12px_rgba(32,33,54,0.04)] hover:shadow-[0_8px_24px_rgba(114,87,232,0.1)] transition flex flex-col"
            >
              <div className={`h-24 bg-gradient-to-br ${group.coverGradient} p-4 flex items-start justify-between`}>
                <Badge variant="neutral" className="bg-white/90 text-[#202136]">
                  {group.subject}
                </Badge>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 text-[#202136] px-2.5 py-0.5 text-[11px] font-bold">
                  {group.privacy === "private" ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                  {group.privacy}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-[#202136] text-base">{group.name}</h3>
                  <p className="text-xs text-[#777A91] mt-1 line-clamp-2">{group.description}</p>
                  <p className="text-xs font-semibold text-[#777A91] mt-3 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> {group.memberIds.length} members
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#EBEAF2]">
                  {isMember ? (
                    <Link
                      href={`/groups/${group.id}`}
                      className="w-full py-2 rounded-xl bg-[#EEE9FF] text-[#5E43D4] text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#E1D8FF] transition"
                    >
                      Open Group <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : isPending ? (
                    <span className="w-full py-2 rounded-xl bg-[#FFF0B8] text-[#854D0E] text-xs font-bold text-center">
                      Request Pending
                    </span>
                  ) : (
                    <button
                      onClick={() => joinGroup(group.id)}
                      className="w-full py-2 rounded-xl bg-[#7257E8] hover:bg-[#5E43D4] text-white text-xs font-bold transition cursor-pointer"
                    >
                      {group.privacy === "private" ? "Request to Join" : "Join Group"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create a Study Group">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Group Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Chemistry Lab Crew"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will your group focus on?"
              className="w-full px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Subject</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Privacy</label>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as GroupPrivacy)}
                className="w-full px-3 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold text-sm cursor-pointer"
          >
            Create Study Group
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
