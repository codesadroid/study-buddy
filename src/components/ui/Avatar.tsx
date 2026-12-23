"use client";

import { cn, getInitials } from "@/lib/utils";

const AVATAR_GRADIENTS = [
  "from-[#7257E8] to-[#9B85FF]",
  "from-[#477BFA] to-[#74A0FF]",
  "from-[#FF8E8E] to-[#FFB38A]",
  "from-[#34D399] to-[#477BFA]",
  "from-[#F59E0B] to-[#FF8E8E]",
  "from-[#8B5CF6] to-[#477BFA]",
];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return Math.abs(h);
}

interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base",
  xl: "w-16 h-16 text-lg",
};

export function Avatar({ name, src, size = "md", online, className }: AvatarProps) {
  const gradient = AVATAR_GRADIENTS[hashName(name)];
  return (
    <div className={cn("relative shrink-0 inline-flex", className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn(
            "rounded-2xl object-cover ring-2 ring-white shadow-sm",
            SIZE_CLASSES[size]
          )}
        />
      ) : (
        <div
          className={cn(
            "rounded-2xl bg-gradient-to-br text-white font-bold flex items-center justify-center ring-2 ring-white shadow-sm select-none",
            gradient,
            SIZE_CLASSES[size]
          )}
        >
          {getInitials(name)}
        </div>
      )}
      {online && (
        <span
          title="Studying now"
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white animate-pulse-soft"
        />
      )}
    </div>
  );
}
