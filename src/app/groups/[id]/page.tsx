"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Users, LogOut, Lock, Globe } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatRelativeTime } from "@/lib/utils";

function GroupDetailContent() {
  const params = useParams();
  const router = useRouter();
  const groupId = String(params.id);
  const {
    currentUser,
    groups,
    groupMessages,
    getStudentById,
    joinGroup,
    leaveGroup,
    sendGroupMessage,
  } = useStudyBuddy();
  const [draft, setDraft] = useState("");

  if (!currentUser) return null;

  const group = groups.find((g) => g.id === groupId);
  if (!group) {
    return (
      <AppShell>
        <div className="rounded-[24px] bg-white border border-[#EBEAF2] p-12 text-center">
          <p className="font-bold text-[#202136]">Study group not found</p>
          <Link href="/groups" className="text-sm text-[#7257E8] font-bold mt-2 inline-block">
            Back to groups
          </Link>
        </div>
      </AppShell>
    );
  }

  const isMember = group.memberIds.includes(currentUser.id);
  const messages = groupMessages.filter((m) => m.groupId === groupId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendGroupMessage(groupId, draft);
    setDraft("");
  };

  return (
    <AppShell>
      <Link
        href="/groups"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#777A91] hover:text-[#202136] mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Study Groups
      </Link>

      <div className={`rounded-[28px] bg-gradient-to-br ${group.coverGradient} p-6 md:p-8 text-white mb-6 shadow-sm`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-white/20 text-white">{group.subject}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                {group.privacy === "private" ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                {group.privacy}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">{group.name}</h1>
            <p className="text-white/85 text-sm mt-1 max-w-2xl">{group.description}</p>
          </div>
          {isMember ? (
            <button
              onClick={() => {
                leaveGroup(group.id);
                router.push("/groups");
              }}
              className="px-4 py-2 rounded-2xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Leave Group
            </button>
          ) : (
            <button
              onClick={() => joinGroup(group.id)}
              className="px-5 py-2.5 rounded-2xl bg-white text-[#7257E8] text-sm font-bold cursor-pointer"
            >
              {group.privacy === "private" ? "Request Access" : "Join Group"}
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Group Discussion */}
        <div className="lg:col-span-8 rounded-[24px] bg-white border border-[#EBEAF2] p-5 flex flex-col min-h-[420px]">
          <h2 className="text-base font-extrabold text-[#202136] mb-4">Group Discussion</h2>
          <div className="flex-1 space-y-3 overflow-y-auto mb-4">
            {messages.length === 0 ? (
              <p className="text-sm text-[#777A91] text-center py-10">
                No messages yet. Say hi and kick off the study discussion!
              </p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="flex items-start gap-3">
                  <Avatar name={m.senderName} size="sm" />
                  <div className="flex-1 rounded-2xl bg-[#F8F8FC] border border-[#EBEAF2] p-3">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-bold text-[#202136]">{m.senderName}</span>
                      <span className="text-[10px] text-[#777A91]">{formatRelativeTime(m.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#202136]">{m.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          {isMember ? (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Share a note, question, or session link..."
                className="flex-1 px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <p className="text-xs text-[#777A91] text-center py-2 bg-[#F8F8FC] rounded-xl">
              Join this group to participate in the discussion.
            </p>
          )}
        </div>

        {/* Members */}
        <div className="lg:col-span-4 rounded-[24px] bg-white border border-[#EBEAF2] p-5 h-fit">
          <h2 className="text-base font-extrabold text-[#202136] mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#7257E8]" />
            Members ({group.memberIds.length})
          </h2>
          <div className="space-y-3">
            {group.memberIds.map((memberId) => {
              const member = getStudentById(memberId);
              if (!member) return null;
              return (
                <div key={memberId} className="flex items-center gap-3">
                  <Avatar name={member.fullName} size="sm" online={member.isStudyingNow} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#202136] truncate">
                      {member.fullName}
                      {memberId === group.ownerId && (
                        <span className="ml-1.5 text-[10px] font-bold text-[#7257E8] bg-[#EEE9FF] px-1.5 py-0.5 rounded-full">
                          Host
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#777A91] truncate">{member.university}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function GroupDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F8FC]" />}>
      <GroupDetailContent />
    </Suspense>
  );
}
