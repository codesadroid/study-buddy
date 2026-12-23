"use client";

import Link from "next/link";
import { MessageCircle, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStudyBuddy } from "@/context/StudyBuddyContext";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";

export default function MessagesPage() {
  const { currentUser, conversations, getStudentById } = useStudyBuddy();

  if (!currentUser) return null;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#202136]">Messages</h1>
        <p className="text-sm text-[#777A91] mt-1">
          Chat with your connected study buddies and coordinate sessions.
        </p>
      </div>

      <div className="rounded-[24px] bg-white border border-[#EBEAF2] overflow-hidden shadow-[0_2px_12px_rgba(32,33,54,0.04)] divide-y divide-[#EBEAF2]">
        {conversations.length === 0 ? (
          <div className="p-12 text-center">
            <MessageCircle className="w-8 h-8 text-[#777A91] mx-auto mb-2" />
            <p className="font-bold text-[#202136]">No conversations yet</p>
            <Link
              href="/discover"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#7257E8] hover:underline"
            >
              Connect with a study buddy <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          conversations.map((conv) => {
            const otherId = conv.participantIds.find((id) => id !== currentUser.id) || "";
            const other = getStudentById(otherId);
            if (!other) return null;
            const unread = conv.unreadCount[currentUser.id] || 0;
            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="flex items-center justify-between gap-4 p-4 md:p-5 hover:bg-[#F8F8FC] transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar name={other.fullName} size="md" online={other.isStudyingNow} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-[#202136] truncate">{other.fullName}</p>
                      {unread > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#FF8E8E] text-white text-[10px] font-bold">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#777A91] truncate mt-0.5">
                      {conv.lastMessage || "Start a conversation..."}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#777A91] shrink-0">
                  {formatRelativeTime(conv.lastMessageAt)}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
