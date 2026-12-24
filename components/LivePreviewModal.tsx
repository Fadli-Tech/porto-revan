"use client";

import React, { useState } from "react";
import {
  X,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
  Globe,
  RefreshCw,
} from "lucide-react";
import type { ProjectItem } from "@/lib/cms-types";
import { ProjectThumbnail } from "./ProjectThumbnail";

interface LivePreviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

type ViewportMode = "desktop" | "tablet" | "mobile";

export function LivePreviewModal({ project, onClose }: LivePreviewModalProps) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [iframeKey, setIframeKey] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  if (!project) return null;

  const hasValidUrl =
    project.livePreviewUrl &&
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl h-[88vh] bg-[#F8F8F7] rounded-3xl shadow-2xl border border-black/10 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Browser-like Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white border-b border-black/5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm sm:text-base text-neutral-900 truncate">
                {project.title}
              </h3>
              <p className="text-xs text-neutral-500 truncate">
                {project.client ? `${project.client} · ` : ""}
                {project.year}
              </p>
            </div>
          </div>

          {/* Viewport Switcher */}
          <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-full">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`p-1.5 rounded-full transition ${
                viewport === "desktop"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
              title="Desktop view"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("tablet")}
              className={`p-1.5 rounded-full transition ${
                viewport === "tablet"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
              title="Tablet view"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`p-1.5 rounded-full transition ${
                viewport === "mobile"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
              title="Mobile view"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {hasValidUrl && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowFallback(false);
                    setIframeKey((k) => k + 1);
                  }}
                  className="p-2 rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition"
                  title="Reload preview"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <a
                  href={project.livePreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#181818] text-white text-xs font-medium hover:bg-neutral-800 transition"
                >
                  Open Live
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* URL Bar + Toggle */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2 bg-[#F3F3F2] border-b border-black/5 text-xs">
          <div className="flex items-center gap-2 text-neutral-500 truncate">
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate font-mono text-[11px]">
              {project.livePreviewUrl || "No live URL configured"}
            </span>
          </div>
          {hasValidUrl && (
            <button
              type="button"
              onClick={() => setShowFallback((v) => !v)}
              className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 underline shrink-0"
            >
              {showFallback ? "Switch to Live Iframe" : "Show Thumbnail Card"}
            </button>
          )}
        </div>

        {/* Preview Stage */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 flex flex-col items-center justify-start bg-[#EAEAE8]">
          <div
            className={`${frameWidthClass} h-full min-h-[420px] bg-white rounded-2xl shadow-lg border border-black/10 overflow-hidden transition-all duration-300 flex flex-col`}
          >
            {hasValidUrl && !showFallback ? (
              <iframe
                key={iframeKey}
                src={project.livePreviewUrl}
                title={`Live preview of ${project.title}`}
                className="w-full h-full flex-1 border-0 bg-white"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
            ) : (
              <div className="w-full h-full flex flex-col">
                <div className="flex-1 min-h-[280px]">
                  <ProjectThumbnail project={project} />
                </div>
                <div className="p-6 border-t border-neutral-100 bg-white">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
