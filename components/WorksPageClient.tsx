"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowRight, Search } from "lucide-react";
import type { CmsData } from "@/lib/cms-types";
import { DennisNavbar } from "./DennisNavbar";
import { ProjectThumbnail } from "./ProjectThumbnail";
import { usePageTransition } from "./TransitionProvider";

gsap.registerPlugin(ScrollTrigger);

export function WorksPageClient({ data }: { data: CmsData }) {
  const { settings, projects } = data;
  const { navigateWithTransition } = usePageTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  const [activeTag, setActiveTag] = useState<string>("All");
  const [query, setQuery] = useState("");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesTag = activeTag === "All" || p.tags.includes(activeTag);
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.client?.toLowerCase().includes(q) ?? false);
      return matchesTag && matchesQuery;
    });
  }, [projects, activeTag, query]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    if (prefersReduced) {
      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    }

    const ctx = gsap.context(() => {
      gsap.from(".works-hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.to(".works-hero-glow", {
        yPercent: 25,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".works-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".archive-card").forEach((card, idx) => {
        const frame = card.querySelector<HTMLElement>(".archive-card-frame");
        gsap.fromTo(
          card,
          { y: 36, opacity: 0, scale: 0.94 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.65,
            delay: (idx % 2) * 0.08,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: "inset(6% 6% 6% 6% round 36px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              duration: 0.75,
              delay: (idx % 2) * 0.08,
              ease: "power2.out",
            }
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, [filteredProjects]);

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#F5F5F4] text-[#141414] overflow-x-clip"
    >
      {/* Top Ambient Lime Glow (spans behind transparent navbar without clipping) */}
      <div
        aria-hidden="true"
        className="works-hero-glow pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse 58% 58% at 50% 22%, rgba(152,248,59,0.55) 0%, rgba(152,248,59,0) 72%)",
        }}
      />

      <DennisNavbar brandName={settings.shortName} />

      {/* Hero Section */}
      <section className="works-hero relative max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-10">

        <div className="relative z-10 max-w-3xl">
          <div className="works-hero-stagger font-serif italic text-lg text-neutral-600 mb-2">
            / All Works ({projects.length})
          </div>
          <h1 className="works-hero-stagger text-4xl sm:text-6xl font-medium tracking-tight leading-[1.04]">
            Crafting digital{" "}
            <span className="font-serif italic font-normal">products</span> that
            scale.
          </h1>
          <p className="works-hero-stagger mt-4 text-sm sm:text-base text-neutral-600 max-w-xl leading-relaxed">
            Kumpulan proyek SaaS produksi, platform web, dan arsitektur sistem
            yang dibangun dengan Next.js, TypeScript, Laravel, dan PostgreSQL.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="works-hero-stagger relative z-10 mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                  activeTag === tag
                    ? "bg-[#1C1C1C] text-white shadow-sm"
                    : "bg-white text-neutral-700 border border-black/[0.07] hover:bg-neutral-100"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-black/[0.08] text-xs focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
            />
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        {filteredProjects.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-black/[0.06]">
            <p className="text-sm text-neutral-500">
              Tidak ada project yang cocok dengan filter ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTag("All");
                setQuery("");
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#1C1C1C] text-white text-xs font-medium cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
            {filteredProjects.map((project) => (
              <article key={project.id} className="archive-card group">
                <button
                  type="button"
                  onClick={() =>
                    navigateWithTransition(
                      `/works/${project.slug}`,
                      project.title
                    )
                  }
                  className="archive-card-frame block w-full text-left relative aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-black/[0.07] shadow-sm group-hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                >
                  <ProjectThumbnail project={project} />
                  <div className="absolute inset-0 bg-neutral-950/0 group-hover:bg-neutral-950/45 transition-all duration-300 flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#98F83B] text-neutral-900 text-xs font-semibold shadow-lg">
                      Detail &amp; Live Preview
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>

                <div className="mt-3.5 px-1 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-medium text-neutral-900">
                      {project.title}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2 max-w-md">
                      {project.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-white border border-black/[0.08] text-[11px] text-neutral-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="relative pt-10 overflow-hidden bg-[#F5F5F4] border-t border-black/[0.05]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-600 pb-6">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigateWithTransition("/", "Home")}
              className="hover:text-neutral-950 transition cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateWithTransition("/about", "About Me")}
              className="hover:text-neutral-950 transition cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateWithTransition("/contact", "Contact")}
              className="hover:text-neutral-950 transition cursor-pointer"
            >
              Contact
            </button>
          </div>
          <div>
            © {new Date().getFullYear()} {settings.name}. All rights reserved.
          </div>
        </div>
        <div className="w-full text-center select-none pointer-events-none overflow-hidden leading-[0.76]">
          <span className="font-serif italic text-[17vw] sm:text-[15.5vw] tracking-tight text-[#141414] block translate-y-[10%]">
            {settings.name}
          </span>
        </div>
      </footer>
    </div>
  );
}
