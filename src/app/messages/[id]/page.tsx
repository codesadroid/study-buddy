"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";

function ConversationContent() {
  const params = useParams();
  const convId = String(params.id);
  const {
    currentUser,
    conversations,
    directMessages,
    getStudentById,
    sendDirectMessage,
    markConversationRead,
  } = useStudyBuddy();
  const [draft, setDraft] = useState("");

  useEffect(() => {
    markConversationRead(convId);
  }, [convId, markConversationRead]);

  if (!currentUser) return null;

  const conv = conversations.find((c) => c.id === convId);
  const otherId = conv?.participantIds.find((id) => id !== currentUser.id) || "";
  const other = getStudentById(otherId);
  const messages = directMessages.filter((m) => m.conversationId === convId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendDirectMessage(convId, draft);
    setDraft("");
  };

  return (
    <AppShell>
      <div className="rounded-[24px] bg-white border border-[#EBEAF2] overflow-hidden shadow-[0_2px_12px_rgba(32,33,54,0.04)] flex flex-col h-[calc(100vh-11rem)] min-h-[460px]">
        <div className="px-5 py-4 border-b border-[#EBEAF2] flex items-center gap-3">
          <Link href="/messages" className="p-1.5 rounded-xl hover:bg-[#F8F8FC] text-[#777A91]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          {other && (
            <>
              <Avatar name={other.fullName} size="sm" online={other.isStudyingNow} />
              <div>
                <p className="font-bold text-sm text-[#202136]">{other.fullName}</p>
                <p className="text-[11px] text-[#777A91]">
                  {other.isStudyingNow ? `Studying ${other.studyingSubject || "now"}` : other.university}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8F8FC]/60">
          {messages.length === 0 ? (
            <p className="text-sm text-[#777A91] text-center py-10">
              Say hi and plan your first study session together!
            </p>
          ) : (
            messages.map((m) => {
              const isMe = m.senderId === currentUser.id;
              return (
                <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm ${
                      isMe
                        ? "bg-[#7257E8] text-white rounded-br-md"
                        : "bg-white border border-[#EBEAF2] text-[#202136] rounded-bl-md"
                    }`}
                  >
                    <p>{m.content}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? "text-white/70" : "text-[#777A91]"}`}>
                      {formatRelativeTime(m.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-[#EBEAF2] bg-white flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] text-sm focus:bg-white focus:border-[#7257E8] focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] text-white font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </AppShell>
  );
}

export default function ConversationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F8FC]" />}>
      <ConversationContent />
    </Suspense>
  );
}
