"use client";

import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "purple" | "blue" | "mint" | "sunny" | "coral" | "neutral";
  className?: string;
}

const VARIANT_CLASSES = {
  purple: "bg-[#EEE9FF] text-[#5E43D4]",
  blue: "bg-[#E8F1FF] text-[#3668E6]",
  mint: "bg-[#DDF8E9] text-[#166534]",
  sunny: "bg-[#FFF0B8] text-[#854D0E]",
  coral: "bg-[#FFE8E8] text-[#B91C1C]",
  neutral: "bg-[#F3F2F8] text-[#5D6078]",
};

export function Badge({ children, variant = "purple", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
