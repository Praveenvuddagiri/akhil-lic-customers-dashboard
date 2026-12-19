"use client";
import { useState } from "react";

// Shows /lic-logo.png (drop your own logo file in /public) and falls back to a generic emblem.
export default function Logo({ size = 32 }) {
  const [fallback, setFallback] = useState(false);
  if (!fallback)
    return <img src="/lic-logo.png" alt="LIC" height={size} style={{ height: size, width: "auto" }} onError={() => setFallback(true)} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="LIC">
      <rect width="64" height="64" rx="14" fill="#1d4ed8" />
      <path d="M32 10 12 18v14c0 12 8 19 20 24 12-5 20-12 20-24V18z" fill="#fff" />
      <path d="M32 20c5 6 8 10 8 15a8 8 0 0 1-16 0c0-3 1-5 3-8 1 2 2 3 3 3 1-3 1-6 2-10z" fill="#f59e0b" />
    </svg>
  );
}
