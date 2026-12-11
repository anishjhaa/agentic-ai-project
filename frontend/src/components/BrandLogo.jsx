import React from "react";
import { cn } from "@/lib/utils";

export function BrandMark({ className = "size-8", glow = false }) {
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 p-[1.5px] shadow-[0_8px_28px_rgba(168,85,247,0.45)]",
        glow && "shadow-[0_0_44px_rgba(168,85,247,0.6)]",
        className
      )}
    >
      <div className="flex size-full items-center justify-center rounded-[10.5px] bg-[#090b1a]/95">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-[64%]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="automateai-grad"
              x1="4"
              y1="4"
              x2="28"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f0abfc" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <path
            d="M16 4L6 26.5H10.8L16 14.2L21.2 26.5H26L16 4Z"
            fill="url(#automateai-grad)"
          />
          <path
            d="M10.5 21.5C13.8 19.6 18.2 19.6 21.5 21.5"
            stroke="#f5f3ff"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="16" cy="4.5" r="2.2" fill="#22d3ee" />
          <circle cx="8.4" cy="25.5" r="1.6" fill="#f0abfc" />
          <circle cx="23.6" cy="25.5" r="1.6" fill="#22d3ee" />
        </svg>
      </div>
    </div>
  );
}

export function BrandLogo({
  size = "sm",
  showBadge = false,
  className = "",
}) {
  const sizes = {
    sm: { mark: "size-8", text: "text-base" },
    md: { mark: "size-10", text: "text-lg" },
    lg: { mark: "size-14", text: "text-2xl" },
  };
  const current = sizes[size] || sizes.sm;

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className={current.mark} glow={size === "lg"} />
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "font-display font-bold tracking-tight text-white",
            current.text
          )}
        >
          Automate
          <span className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
            AI
          </span>
        </span>
        {showBadge && (
          <span className="rounded-full border border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fuchsia-200">
            Studio
          </span>
        )}
      </div>
    </div>
  );
}

export default BrandLogo;
