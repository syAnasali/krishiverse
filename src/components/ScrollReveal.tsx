"use client";

import type { ReactNode } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export function ScrollReveal({
  children,
  className = "",
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  variant?: "up" | "left";
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>(0.12);
  return (
    <div
      ref={ref}
      data-visible={visible}
      className={`${variant === "left" ? "kv-reveal-left" : "kv-reveal"} ${className}`}
    >
      {children}
    </div>
  );
}
