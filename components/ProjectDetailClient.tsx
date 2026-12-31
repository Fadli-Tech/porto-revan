"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Building2,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  Globe,
  Maximize2,
} from "lucide-react";
import type { ProjectItem } from "@/lib/cms-types";
import { AppLogoBadge } from "./AppLogoBadge";
import { ProjectThumbnail } from "./ProjectThumbnail";
import { LivePreviewModal } from "./LivePreviewModal";
import { usePageTransition } from "./TransitionProvider";

type ViewportMode = "desktop" | "tablet" | "mobile";

export function ProjectDetailClient({
  project,
  ownerName,
}: {
  project: ProjectItem;
  ownerName: string;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [iframeKey, setIframeKey] = useState(0);
  const { navigateWithTransition } = usePageTransition();

  const hasValidUrl =
    Boolean(project.livePreviewUrl) &&
    project.livePreviewUrl !== "https://example.com" &&
    (project.livePreviewUrl.startsWith("http://") ||
      project.livePreviewUrl.startsWith("https://") ||
      project.livePreviewUrl.startsWith("/"));

  const frameWidthClass =
    viewport === "desktop"
      ? "w-full"
      : viewport === "tablet"
      ? "w-[768px] max-w-full"
      : "w-[390px] max-w-full";

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#141414] overflow-x-clip">
      {/* Top Bar */}
      <header className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigateWithTransition("/", "Home")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-black/10 text-xs font-medium text-neutral-800 hover:bg-neutral-100 transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </button>
        <span className="font-serif italic text-xl text-neutral-800">
          {ownerName}
        </span>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Project Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div className="flex items-start gap-4">
            <AppLogoBadge project={project} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-white border border-black/10 text-[11px] font-medium text-neutral-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-neutral-900">
                {project.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#98F83B] text-neutral-900 text-xs font-semibold hover:brightness-95 transition shadow-sm cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Fullscreen
            </button>
            {hasValidUrl && (
              <a
                href={project.livePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium hover:bg-neutral-800 transition shadow-sm"
              >
                Visit Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Inline Live Preview Browser Stage */}
        <div className="bg-white rounded-3xl border border-black/[0.08] shadow-sm mb-10 overflow-hidden">
          {/* Browser Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#FAFAF9] border-b border-black/[0.06]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-black/[0.06] text-[11px] text-neutral-500 max-w-[240px] sm:max-w-xs truncate">
                <Globe className="w-3 h-3 shrink-0 text-neutral-400" />
                <span className="truncate">
                  {hasValidUrl ? project.livePreviewUrl : "Live URL belum diatur"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 bg-neutral-200/70 p-0.5 rounded-full">
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  className={`p-1.5 rounded-full transition cursor-pointer ${
                    viewport === "desktop"
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                  title="Desktop view"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("tablet")}
                  className={`p-1.5 rounded-full transition cursor-pointer ${
                    viewport === "tablet"
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                  title="Tablet view"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  className={`p-1.5 rounded-full transition cursor-pointer ${
                    viewport === "mobile"
                      ? "bg-white text-neutral-900 shadow-2xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                  title="Mobile view"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>

              {hasValidUrl && (
                <button
                  type="button"
                  onClick={() => setIframeKey((k) => k + 1)}
                  className="p-1.5 rounded-full bg-white border border-black/[0.06] text-neutral-600 hover:bg-neutral-100 transition cursor-pointer"
                  title="Reload preview"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Iframe Viewport */}
          <div className="bg-neutral-100/80 p-2 sm:p-4 flex justify-center">
            <div
              className={`${frameWidthClass} h-[480px] sm:h-[600px] bg-white rounded-2xl border border-black/[0.06] overflow-hidden shadow-xs transition-all duration-300`}
            >
              {hasValidUrl ? (
                <iframe
                  key={iframeKey}
                  src={project.livePreviewUrl}
                  title={`${project.title} Live Preview`}
                  className="w-full h-full border-0 bg-white"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              ) : (
                <div className="relative w-full h-full">
                  <ProjectThumbnail project={project} />
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-neutral-900/85 text-white text-[11px] font-medium backdrop-blur-sm whitespace-nowrap shadow-lg">
                    Tambahkan Live Preview URL di /admin untuk menampilkan iframe website
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Details & Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 bg-white rounded-3xl p-6 sm:p-10 border border-black/[0.06] shadow-xs">
          <div className="md:col-span-8">
            <h2 className="text-xs uppercase tracking-wider font-semibold text-neutral-400 mb-3">
              Project Overview
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-neutral-700">
              {project.description}
            </p>
          </div>
          <div className="md:col-span-4 space-y-4 border-t md:border-t-0 md:border-l border-black/10 pt-5 md:pt-0 md:pl-8">
            <div className="flex items-center gap-3">
              <Building2 className="w-4 h-4 text-neutral-400" />
              <div>
                <div className="text-[11px] text-neutral-400">Client</div>
                <div className="text-xs font-semibold text-neutral-900">
                  {project.client || "Confidential"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-neutral-400" />
              <div>
                <div className="text-[11px] text-neutral-400">Year</div>
                <div className="text-xs font-semibold text-neutral-900">
                  {project.year}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <LivePreviewModal
        project={previewOpen ? project : null}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
