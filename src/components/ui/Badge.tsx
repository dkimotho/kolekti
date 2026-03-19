"use client";

import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "error" | "warning" | "neutral" | "gold";
  size?: "sm" | "md";
}

const badgeVariants = {
  success: "bg-green-100 text-green-700",
  error: "bg-red-100 text-red-700",
  warning: "bg-amber-100 text-amber-700",
  neutral: "bg-forest-100 text-forest-700",
  gold: "bg-gold-100 text-gold-800",
};

export function Badge({ children, variant = "neutral", size = "sm" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full font-semibold
        ${badgeVariants[variant]}
        ${size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"}
      `}
    >
      {children}
    </span>
  );
}
