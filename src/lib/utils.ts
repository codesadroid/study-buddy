export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

export function getFirstName(name: string): string {
  return name.trim().split(" ")[0] || "Student";
}

const SUBJECT_COLOR_MAP: Record<string, string> = {
  Mathematics: "bg-[#EEE9FF] text-[#5E43D4]",
  Physics: "bg-[#E8F1FF] text-[#2F5FD0]",
  Chemistry: "bg-[#DDF8E9] text-[#166534]",
  Biology: "bg-[#DDF8E9] text-[#15803D]",
  "Computer Science": "bg-[#E8F1FF] text-[#3668E6]",
  Programming: "bg-[#EEE9FF] text-[#7257E8]",
  Economics: "bg-[#FFF0B8] text-[#854D0E]",
  Business: "bg-[#FFF0B8] text-[#92400E]",
  Literature: "bg-[#FFE8E8] text-[#B91C1C]",
  History: "bg-[#FFE8E8] text-[#991B1B]",
  Psychology: "bg-[#EEE9FF] text-[#6D28D9]",
  Design: "bg-[#FFE8E8] text-[#C2410C]",
};

export function getSubjectColor(subject: string): string {
  return SUBJECT_COLOR_MAP[subject] ?? "bg-[#EEE9FF] text-[#7257E8]";
}

export function formatTimeRemaining(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatRelativeTime(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffSec = Math.floor((now - then) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatSessionDate(dateStr: string): string {
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  if (dateStr === today) return "Today";
  if (dateStr === tomorrow) return "Tomorrow";
  return new Date(dateStr + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function getConversationId(userA: string, userB: string): string {
  return [userA, userB].sort().join("__");
}
