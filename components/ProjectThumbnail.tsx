"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ProjectItem } from "@/lib/cms-types";

interface ProjectThumbnailProps {
  project: ProjectItem;
  compact?: boolean;
}

export function ProjectThumbnail({ project, compact = false }: ProjectThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  const hasValidLiveUrl =
    !project.thumbnailUrl &&
    Boolean(project.livePreviewUrl) &&
    project.livePreviewUrl !== "https://example.com" &&
    (project.livePreviewUrl.startsWith("http://") ||
      project.livePreviewUrl.startsWith("https://") ||
      project.livePreviewUrl.startsWith("/"));

  useEffect(() => {
    if (!hasValidLiveUrl) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasValidLiveUrl]);

  if (project.thumbnailUrl) {
    return (
      <img
        src={project.thumbnailUrl}
        alt={project.title}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top"
      />
    );
  }

  if (hasValidLiveUrl) {
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full overflow-hidden bg-white select-none"
      >
        {inView ? (
          <iframe
            src={project.livePreviewUrl}
            title={`${project.title} preview`}
            loading="lazy"
            tabIndex={-1}
            sandbox="allow-scripts allow-same-origin"
            className={
              compact
                ? "w-[166.67%] h-[166.67%] origin-top-left scale-[0.6] border-0 bg-white pointer-events-none"
                : "w-[250%] h-[250%] origin-top-left scale-[0.4] border-0 bg-white pointer-events-none"
            }
          />
        ) : (
          <div className="w-full h-full bg-[#FAFAF9] flex items-center justify-center text-[10px] text-neutral-400">
            {project.title}
          </div>
        )}
      </div>
    );
  }

  // Bespoke high-craft UI mockup fallbacks matching the reference aesthetic
  const slug = project.slug.toLowerCase();

  if (slug.includes("finvera")) {
    return (
      <div className="w-full h-full bg-[#F8FAFC] p-3 sm:p-4 flex gap-2.5 text-[9px] text-neutral-700 select-none overflow-hidden">
        <div className="w-1/4 bg-white rounded-lg p-2.5 border border-neutral-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-neutral-900 mb-3">
              <span className="w-2.5 h-2.5 rounded bg-blue-600 inline-block" />
              Finvera
            </div>
            <div className="space-y-1.5 text-[8px] text-neutral-400">
              <div className="bg-blue-50 text-blue-600 font-medium px-1.5 py-1 rounded">Overview</div>
              <div className="px-1.5 py-0.5">Analytics</div>
              <div className="px-1.5 py-0.5">Treasury</div>
              <div className="px-1.5 py-0.5">Invoices</div>
            </div>
          </div>
          <div className="text-[7px] text-neutral-400">v2.4 Pro</div>
        </div>
        <div className="flex-1 flex flex-col gap-2.5">
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white rounded-lg p-2 border border-neutral-100">
              <div className="text-[7px] text-neutral-400">Total Revenue</div>
              <div className="text-xs font-bold text-neutral-900 mt-0.5">$48,290</div>
              <div className="text-[7px] text-emerald-600 mt-0.5">+14.2%</div>
            </div>
            <div className="bg-white rounded-lg p-2 border border-neutral-100">
              <div className="text-[7px] text-neutral-400">Active Users</div>
              <div className="text-xs font-bold text-neutral-900 mt-0.5">2,948</div>
              <div className="text-[7px] text-emerald-600 mt-0.5">+8.1%</div>
            </div>
            <div className="bg-white rounded-lg p-2 border border-neutral-100">
              <div className="text-[7px] text-neutral-400">Net Margin</div>
              <div className="text-xs font-bold text-neutral-900 mt-0.5">68.4%</div>
              <div className="text-[7px] text-blue-600 mt-0.5">Optimal</div>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-lg p-2.5 border border-neutral-100 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-neutral-800 text-[9px]">Cashflow Overview</span>
              <span className="text-[7px] px-1.5 py-0.5 rounded bg-neutral-100">Monthly</span>
            </div>
            <div className="flex items-end gap-1.5 h-16 sm:h-20 pt-2">
              {[38, 52, 44, 70, 62, 88, 76, 95, 82, 68].map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t"
                  style={{
                    height: `${h}%`,
                    backgroundColor: idx === 7 ? "#2563EB" : "#DBEAFE",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug.includes("havenly")) {
    return (
      <div className="w-full h-full bg-[#F9FAFB] p-3 sm:p-4 flex flex-col gap-2.5 text-[9px] text-neutral-700 select-none overflow-hidden">
        <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-neutral-100">
          <span className="font-semibold text-neutral-900">Havenly.</span>
          <div className="flex gap-2 text-[7px] text-neutral-500">
            <span>Buy</span>
            <span>Rent</span>
            <span>Architects</span>
          </div>
          <span className="bg-neutral-900 text-white px-2 py-0.5 rounded text-[7px]">Explore</span>
        </div>
        <div className="flex-1 grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-gradient-to-br from-stone-800 to-stone-600 p-3 text-white flex flex-col justify-between">
            <span className="text-[7px] uppercase tracking-wider text-lime-300">Featured Villa</span>
            <div>
              <div className="text-[11px] sm:text-xs font-semibold leading-tight">
                Discover Your Dream Modern Home
              </div>
              <div className="mt-1.5 inline-block bg-[#96F738] text-neutral-900 font-semibold px-2 py-0.5 rounded text-[7px]">
                View 3D Tour
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex-1 bg-white rounded-lg p-2.5 border border-neutral-100 flex flex-col justify-center">
              <div className="grid grid-cols-3 gap-1 text-center">
                <div>
                  <div className="font-bold text-neutral-900 text-[10px]">20+</div>
                  <div className="text-[6px] text-neutral-400">Cities</div>
                </div>
                <div>
                  <div className="font-bold text-neutral-900 text-[10px]">8.2K</div>
                  <div className="text-[6px] text-neutral-400">Listings</div>
                </div>
                <div>
                  <div className="font-bold text-neutral-900 text-[10px]">98%</div>
                  <div className="text-[6px] text-neutral-400">Verified</div>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-stone-200 rounded-lg p-2 flex items-end justify-between">
              <span className="text-[8px] font-semibold text-stone-800">Minimalist Loft</span>
              <span className="text-[7px] bg-white px-1.5 py-0.5 rounded font-medium">$1.4M</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug.includes("cluvia")) {
    return (
      <div className="w-full h-full bg-[#111827] p-3 sm:p-4 flex flex-col justify-between text-white select-none overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[10px] tracking-tight">Cluvia Academy</span>
          <span className="text-[7px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">
            Live Cohort
          </span>
        </div>
        <div className="my-auto py-2">
          <div className="text-xs sm:text-sm font-semibold leading-snug max-w-[85%]">
            Grow Your Skills With Smarter Design Mentorship
          </div>
          <div className="mt-2 flex gap-1.5">
            <span className="bg-orange-500 text-white text-[7px] font-semibold px-2.5 py-1 rounded-full">
              Start Learning
            </span>
            <span className="bg-white/10 text-white text-[7px] px-2.5 py-1 rounded-full">
              Curriculum
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pb-1">
          {["UI Systems", "Prototyping", "UX Research"].map((item) => (
            <div key={item} className="bg-white/10 rounded-lg p-2 border border-white/10 min-w-0">
              <div className="w-3 h-3 rounded bg-orange-400/80 mb-1" />
              <div className="text-[7.5px] font-medium truncate">{item}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug.includes("trusten")) {
    return (
      <div className="w-full h-full bg-[#EEF2F6] p-3 sm:p-4 flex items-center justify-center gap-2.5 select-none overflow-hidden">
        <div className="w-[30%] h-[88%] bg-white rounded-2xl p-2 shadow-sm border border-neutral-200 flex flex-col justify-between">
          <div className="w-6 h-1 bg-neutral-200 rounded-full mx-auto" />
          <div className="bg-emerald-500 text-white rounded-xl p-2 text-[7px]">
            <div className="opacity-80">Balance</div>
            <div className="font-bold text-[10px] mt-0.5">$14,820</div>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 bg-neutral-100 rounded w-full" />
            <div className="h-1.5 bg-neutral-100 rounded w-2/3" />
          </div>
        </div>
        <div className="w-[32%] h-[96%] bg-[#0F172A] text-white rounded-2xl p-2.5 shadow-md flex flex-col justify-between">
          <div className="w-8 h-1 bg-white/20 rounded-full mx-auto" />
          <div>
            <div className="text-[7px] text-lime-300">Trusten Card</div>
            <div className="text-[10px] font-semibold mt-0.5">Simple Banking Anywhere</div>
          </div>
          <div className="bg-[#96F738] text-neutral-900 text-center py-1 rounded-lg text-[7px] font-semibold">
            Send Money
          </div>
        </div>
        <div className="w-[30%] h-[88%] bg-white rounded-2xl p-2 shadow-sm border border-neutral-200 flex flex-col justify-between">
          <div className="w-6 h-1 bg-neutral-200 rounded-full mx-auto" />
          <div className="text-[8px] font-semibold text-neutral-800">Hello Again!</div>
          <div className="space-y-1.5">
            <div className="h-4 bg-neutral-100 rounded-md" />
            <div className="h-4 bg-neutral-900 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  // Generic clean mockup for any newly added CMS project without an uploaded image
  const accent = project.accentColor || "#84CC16";
  return (
    <div className="w-full h-full bg-white p-4 flex flex-col justify-between select-none overflow-hidden border border-neutral-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
          <span className="text-[10px] font-semibold text-neutral-800">{project.title}</span>
        </div>
        <span className="text-[8px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500">
          {project.year}
        </span>
      </div>
      <div className="my-auto space-y-2">
        <div
          className="h-12 rounded-xl opacity-15"
          style={{ backgroundColor: accent }}
        />
        {!compact && (
          <div className="grid grid-cols-2 gap-2">
            <div className="h-8 rounded-lg bg-neutral-100" />
            <div className="h-8 rounded-lg bg-neutral-100" />
          </div>
        )}
      </div>
      <div className="flex gap-1.5">
        {project.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="text-[8px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
