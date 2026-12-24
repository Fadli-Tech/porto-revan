"use client";

import React from "react";
import type { ProjectItem } from "@/lib/cms-types";

export function AppLogoBadge({
  project,
  size = "md",
}: {
  project: ProjectItem;
  size?: "sm" | "md" | "lg";
}) {
  const slug = project.slug.toLowerCase();
  const sizeClasses =
    size === "sm"
      ? "w-7 h-7 rounded-lg text-[11px]"
      : size === "lg"
      ? "w-12 h-12 rounded-2xl text-lg"
      : "w-9 h-9 rounded-xl text-xs";

  let bg = project.accentColor || "#18181B";
  let symbol = project.title.slice(0, 2).toUpperCase();

  if (slug.includes("finvera")) {
    bg = "#2563EB";
    symbol = "Fv";
  } else if (slug.includes("havenly")) {
    bg = "#1C1917";
    symbol = "Hv";
  } else if (slug.includes("cluvia")) {
    bg = "#EA580C";
    symbol = "Cl";
  } else if (slug.includes("trusten")) {
    bg = "#0D9488";
    symbol = "Tr";
  }

  return (
    <div
      className={`${sizeClasses} shrink-0 flex items-center justify-center font-bold text-white shadow-sm ring-1 ring-black/10 select-none`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {symbol}
    </div>
  );
}
