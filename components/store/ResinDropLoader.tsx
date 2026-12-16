"use client";

import React from "react";

export default function ResinDropLoader({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={`resin-drop-loader ${className}`}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 40 48" fill="none" aria-hidden="true">
        <path
          className="resin-drop-loader__drop"
          d="M20 2C16 9 7 19 7 28a13 13 0 1 0 26 0C33 19 24 9 20 2Z"
          fill="currentColor"
        />
        <path
          className="resin-drop-loader__fill"
          d="M10 28a10 10 0 0 0 20 0c0-2.6-1.6-5.7-3.8-9H13.8C11.6 22.3 10 25.4 10 28Z"
          fill="#dfbf83"
        />
        <ellipse
          className="resin-drop-loader__ripple"
          cx="20"
          cy="43"
          rx="12"
          ry="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}
