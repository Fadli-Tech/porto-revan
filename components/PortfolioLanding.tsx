"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowRight,
  Award,
  Compass,
  ExternalLink,
  Eye,
  Mail,
  Menu,
  PenTool,
  Rocket,
  Send,
  Settings,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import type { CmsData, ProjectItem } from "@/lib/cms-types";
import { ProjectThumbnail } from "./ProjectThumbnail";
import { LivePreviewModal } from "./LivePreviewModal";
import {
  DeviceMockupShowcase,
  IPhoneFrame,
  MacBookProFrame,
} from "./DeviceMockupShowcase";
import { PaperPlaneDecoration } from "./PaperPlaneDecoration";
import { DennisNavbar } from "./DennisNavbar";
import { SocialLinks } from "./SocialLinks";
import { TechStackOrbit } from "./TechStackOrbit";
import { usePageTransition } from "./TransitionProvider";

gsap.registerPlugin(ScrollTrigger);

interface PortfolioLandingProps {
  initialData: CmsData;
}

const MARQUEE_LOGOS = [
  {
    name: "jurukode.id",
    src: "/partner-logo/jurukode-horizontal.svg",
  },
  {
    name: "Google",
    src: "/partner-logo/Google Logo - Colored - zonalogo.com.svg",
  },
  {
    name: "GDG",
    src: "/partner-logo/GDG-Lockup-1Line-Black_vMWBFT9.svg",
  },
  {
    name: "AWS",
    src: "/partner-logo/AWS Logo - Colored - zonalogo.com.svg",
  },
];

const LEFT_PILLS = [
  { label: "Next.js & TypeScript", color: "#F97316", rotate: "-8deg" },
  { label: "PostgreSQL & MySQL", color: "#3B82F6", rotate: "-4deg" },
  { label: "Software Architecture", color: "#18181B", rotate: "-9deg" },
];

const RIGHT_PILLS = [
  { label: "Requirements Analysis", color: "#EAB308", rotate: "7deg" },
  { label: "UI/UX Design", color: "#EC4899", rotate: "5deg" },
  { label: "AI-Assisted Dev", color: "#22C55E", rotate: "8deg" },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Discover",
    desc: "Understanding your goals, users, and challenges through research and strategy.",
    tilt: "-3.5deg",
    offsetY: "0px",
  },
  {
    num: "02",
    title: "Design",
    desc: "Transforming insights into intuitive, beautiful, and functional product experiences.",
    tilt: "2deg",
    offsetY: "-18px",
  },
  {
    num: "03",
    title: "Deliver",
    desc: "Testing, refining, and launching the final product with clarity and precision.",
    tilt: "-2.5deg",
    offsetY: "10px",
  },
];

export function PortfolioLanding({ initialData }: PortfolioLandingProps) {
  const { settings, projects, experiences } = initialData;
  const rootRef = useRef<HTMLDivElement>(null);
  const { navigateWithTransition, preloaderDone } = usePageTransition();

  const [contactOpen, setContactOpen] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(
    null
  );

  // Pick up to 4 projects for the green collage
  const collageProjects = (() => {
    const featured = projects.filter((p) => p.featuredInCollage);
    const pool = featured.length >= 4 ? featured : projects;
    return pool.slice(0, 4);
  })();

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(500, 33);

    if (prefersReduced) {
      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    }

    const ctx = gsap.context(() => {
      // 1. Hero entrance
      gsap.from(".hero-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      // 2b. Flight morph: plane/star/cursor flies along curve & dashed trail follows behind (no floating)
      gsap.utils.toArray<SVGSVGElement>(".flight-decoration").forEach((svg) => {
        const path = svg.querySelector<SVGPathElement>(".flight-path");
        const maskPath = svg.querySelector<SVGPathElement>(".flight-mask-path");
        const mover = svg.querySelector<SVGGElement>(".flight-mover");
        if (!path || !maskPath || !mover) return;

        const total = path.getTotalLength();
        gsap.set(maskPath, { strokeDasharray: total, strokeDashoffset: total });

        const state = { progress: 0 };
        const updateMover = () => {
          const dist = state.progress * total;
          const pt = path.getPointAtLength(dist);
          const ptNext = path.getPointAtLength(Math.min(total, dist + 2));
          const angle =
            Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * (180 / Math.PI);
          mover.setAttribute(
            "transform",
            `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(1)})`
          );
        };
        updateMover();

        const isHero = svg.closest("#hero") !== null;
        if (!isHero) {
          gsap.to(state, {
            progress: 1,
            ease: "none",
            onUpdate: updateMover,
            scrollTrigger: {
              trigger: svg,
              start: "top 92%",
              end: "top 22%",
              scrub: 1.4,
            },
          });
          gsap.to(maskPath, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: svg,
              start: "top 92%",
              end: "top 22%",
              scrub: 1.4,
            },
          });
        }
      });
      gsap.to(".hero-glow", {
        yPercent: 25,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-portrait", {
        yPercent: -4,
        scale: 1.04,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-float-left", {
        y: -36,
        x: -14,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-float-right", {
        y: -48,
        x: 14,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 3. Two-Stage Sticky Morph-to-Fullscreen + Horizontal Carousel
      // Stage 1: Expand dot -> fullscreen BEFORE any horizontal slide starts (prevents Project 1 cut-off)
      const expandTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".collage-section",
          start: "top 88%",
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      expandTl
        .to(
          ".collage-satellite-dot",
          {
            scale: 0,
            opacity: 0,
            stagger: 0.02,
            duration: 0.45,
            ease: "power2.in",
          },
          0
        )
        .fromTo(
          ".collage-morph-box",
          { clipPath: "circle(52px at 50% 86px)" },
          { clipPath: "circle(140% at 50% 50%)", duration: 1, ease: "power2.inOut" },
          0
        )
        .fromTo(
          ".collage-carousel-viewport",
          { opacity: 0, scale: 0.95 },
          { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" },
          0.55
        );

      // Stage 2: Scrub horizontal carousels ONLY after section is fullscreen (top top -> bottom bottom)
      const slideCount = Math.max(collageProjects.length, 1);
      const slideMm = gsap.matchMedia();

      slideMm.add("(min-width: 768px)", () => {
        const desktopTrack = document.querySelector<HTMLElement>(
          ".collage-carousel-track-desktop"
        );
        if (desktopTrack && slideCount > 1) {
          gsap.to(desktopTrack, {
            x: () => -(desktopTrack.scrollWidth - window.innerWidth),
            ease: "none",
            scrollTrigger: {
              trigger: ".collage-section",
              start: "top top",
              end: "bottom bottom",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          });
        }
      });

      slideMm.add("(max-width: 767px)", () => {
        const macTrack = document.querySelector<HTMLElement>(
          ".collage-carousel-track-mobile-mac"
        );
        const phoneTrack = document.querySelector<HTMLElement>(
          ".collage-carousel-track-mobile-phone"
        );

        if (macTrack && slideCount > 1) {
          gsap.to(macTrack, {
            x: () => -(macTrack.scrollWidth - window.innerWidth),
            ease: "none",
            scrollTrigger: {
              trigger: ".collage-section",
              start: "top top",
              end: "bottom bottom",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          });
        }

        if (phoneTrack && slideCount > 1) {
          gsap.fromTo(
            phoneTrack,
            { x: () => -(phoneTrack.scrollWidth - window.innerWidth) },
            {
              x: 0,
              ease: "none",
              scrollTrigger: {
                trigger: ".collage-section",
                start: "top top",
                end: "bottom bottom",
                scrub: 0.85,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      // 4. Intro Statement word-by-word scrub reveal
      gsap.fromTo(
        ".intro-word",
        { color: "#B8B8B5" },
        {
          color: "#141414",
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: ".intro-section",
            start: "top 72%",
            end: "center 42%",
            scrub: true,
          },
        }
      );

      // Floating skill pills parallax
      gsap.to(".skill-pill-left", {
        x: -24,
        y: -18,
        ease: "none",
        scrollTrigger: {
          trigger: ".intro-section",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".skill-pill-right", {
        x: 24,
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: ".intro-section",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // 5. Process cards: responsive scrubbed morph (horizontal fan-out on desktop, vertical stack on mobile)
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const processTl = gsap.timeline({
          scrollTrigger: {
            trigger: ".process-section",
            start: "top 85%",
            end: "center 46%",
            scrub: 0.85,
          },
        });

        processTl
          .fromTo(
            ".process-glow",
            { scale: 0.55, opacity: 0.15 },
            { scale: 1.12, opacity: 0.55, duration: 1, ease: "power2.out" },
            0
          )
          .fromTo(
            ".process-card-0",
            { x: 90, y: 40, rotation: -12, scale: 0.86 },
            {
              x: 0,
              y: 0,
              rotation: -3.5,
              scale: 1,
              duration: 1,
              ease: "power2.out",
            },
            0
          )
          .fromTo(
            ".process-card-1",
            { y: 20, rotation: 7, scale: 0.9 },
            {
              y: -18,
              rotation: 2,
              scale: 1,
              duration: 1,
              ease: "power2.out",
            },
            0
          )
          .fromTo(
            ".process-card-2",
            { x: -90, y: 48, rotation: 12, scale: 0.86 },
            {
              x: 0,
              y: 10,
              rotation: -2.5,
              scale: 1,
              duration: 1,
              ease: "power2.out",
            },
            0
          );

        gsap.utils
          .toArray<SVGPathElement>(".process-connector-desktop")
          .forEach((path) => {
            const length = path.getTotalLength();
            gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
            processTl.to(
              path,
              { strokeDashoffset: 0, duration: 0.7, ease: "power1.inOut" },
              0.3
            );
          });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          ".process-glow",
          { scale: 0.7, opacity: 0.2 },
          {
            scale: 1.08,
            opacity: 0.55,
            scrollTrigger: {
              trigger: ".process-section",
              start: "top 85%",
              end: "center center",
              scrub: 0.8,
            },
          }
        );

        // Per-card scrubbed morph right as each card enters the center of screen
        [0, 1, 2].forEach((idx) => {
          const fromRight = idx % 2 === 0;
          gsap.fromTo(
            `.process-card-${idx}`,
            {
              x: fromRight ? 110 : -110,
              y: 24,
              rotation: fromRight ? 10 : -10,
              scale: 0.84,
            },
            {
              x: 0,
              y: 0,
              rotation: fromRight ? -1.5 : 1.5,
              scale: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: `.process-card-${idx}`,
                start: "top 92%",
                end: "top 48%",
                scrub: 0.9,
              },
            }
          );
        });

        gsap.utils
          .toArray<SVGPathElement>(".process-connector-mobile")
          .forEach((path) => {
            const length = path.getTotalLength();
            gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
            gsap.to(path, {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: path,
                start: "top 90%",
                end: "top 64%",
                scrub: 0.5,
              },
            });
          });
      });

      // 6. Selected Works: per-card scrubbed morph (clipPath + scale + alternating tilt)
      gsap.fromTo(
        ".works-glow",
        { scale: 0.65, opacity: 0.15 },
        {
          scale: 1.12,
          opacity: 0.4,
          scrollTrigger: {
            trigger: "#works",
            start: "top 85%",
            end: "center center",
            scrub: 0.9,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".work-card").forEach((card, idx) => {
        const fromRight = idx % 2 === 0;
        const frame = card.querySelector<HTMLElement>(".work-card-frame");

        gsap.fromTo(
          card,
          {
            x: fromRight ? 55 : -55,
            y: 36,
            rotation: fromRight ? 4 : -4,
            scale: 0.86,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "top 46%",
              scrub: 0.85,
            },
          }
        );

        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: "inset(6% 6% 6% 6% round 40px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 92%",
                end: "top 46%",
                scrub: 0.85,
              },
            }
          );
        }
      });

      ScrollTrigger.refresh();
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // Trigger Hero paper plane flight ONLY after the greeting preloader finishes
  useEffect(() => {
    if (!preloaderDone) return;
    const heroSvg = document.querySelector<SVGSVGElement>(
      "#hero .flight-decoration"
    );
    if (!heroSvg) return;
    const path = heroSvg.querySelector<SVGPathElement>(".flight-path");
    const maskPath =
      heroSvg.querySelector<SVGPathElement>(".flight-mask-path");
    const mover = heroSvg.querySelector<SVGGElement>(".flight-mover");
    if (!path || !maskPath || !mover) return;

    const total = path.getTotalLength();
    const state = { progress: 0 };
    const updateMover = () => {
      const dist = state.progress * total;
      const pt = path.getPointAtLength(dist);
      const ptNext = path.getPointAtLength(Math.min(total, dist + 2));
      const angle =
        Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * (180 / Math.PI);
      mover.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(1)})`
      );
    };

    gsap.to(state, {
      progress: 1,
      duration: 2.8,
      ease: "power2.out",
      onUpdate: updateMover,
    });
    gsap.to(maskPath, {
      strokeDashoffset: 0,
      duration: 2.8,
      ease: "power2.out",
    });
  }, [preloaderDone]);

  const introWords = settings.introStatement.split(" ");

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#F5F5F4] text-[#141414] overflow-x-clip">
      {/* Dennis Snellenberg-Style Navbar + Floating Menu + Curved Drawer */}
      <DennisNavbar
        brandName={settings.shortName}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* SECTION 1: HERO */}
      <section
        id="hero"
        className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-0 min-h-[calc(100svh-150px)] flex flex-col justify-between overflow-hidden"
      >
        {/* Award Laurel Badge */}
        <div className="hero-stagger flex justify-center mb-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs text-neutral-600 font-medium">
            <Award className="w-4 h-4 text-neutral-700" />
            <span>{settings.awardBadge}</span>
          </div>
        </div>

        {/* Hero Headline */}
        <div className="hero-stagger text-center relative z-20">
          <h1 className="text-4xl sm:text-6xl md:text-[64px] font-medium tracking-tight text-[#141414] leading-[1.05]">
            Hi I&apos;m {settings.name}
          </h1>
          <div className="font-serif italic text-6xl sm:text-8xl md:text-[112px] leading-[0.86] tracking-tight text-[#141414] mt-1">
            {settings.roleTitle}
          </div>
        </div>

        {/* Mobile Bio + CTA directly below headline */}
        <div className="md:hidden hero-stagger mt-5 mb-2 flex flex-col items-center gap-3.5 text-center relative z-30">
          <p className="text-xs leading-relaxed text-neutral-700 max-w-xs">
            {settings.heroBio}
          </p>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium shadow-md cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Get In Touch
          </button>
        </div>

        {/* Hero Visual Stage with Lime Glow + Portrait + Floating Elements */}
        <div className="relative mt-auto md:mt-[-36px] min-h-[320px] sm:min-h-[380px] md:min-h-[460px] flex items-end justify-center">
          {/* Vibrant Lime-Green Radial Glow (compositor-friendly, no blur pass) */}
          <div
            aria-hidden="true"
            className="hero-glow pointer-events-none absolute inset-x-[-10%] top-6 bottom-0 rounded-full opacity-75 will-change-transform"
            style={{
              background:
                "radial-gradient(ellipse 62% 55% at 50% 48%, rgba(152,248,59,0.72) 0%, rgba(184,252,110,0.36) 38%, rgba(184,252,110,0) 70%)",
            }}
          />

          {/* Left Floating Availability Pill */}
          <div className="hero-stagger hero-float-left hidden md:flex items-center gap-2.5 absolute left-2 lg:left-6 top-20 z-30 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-black/5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#84F426] pulse-lime" />
            <span className="text-xs font-medium text-neutral-800">
              {settings.availabilityText}
            </span>
          </div>

          {/* Bottom-Left Social Proof */}
          <div className="hero-stagger hidden md:flex items-center gap-3 absolute left-2 lg:left-6 bottom-6 z-30 max-w-[250px]">
            <div className="flex -space-x-2 shrink-0">
              {["#1E293B", "#475569", "#65A30D"].map((bg, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-[#F5F5F4] flex items-center justify-center text-[10px] font-semibold text-white"
                  style={{ backgroundColor: bg }}
                >
                  {["DR", "SN", "AK"][i]}
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-snug text-neutral-600">
              {settings.socialProofText}
            </p>
          </div>

          {/* Paper Airplane flying behind Hero portrait (z-[5], portrait is z-10) */}
          <PaperPlaneDecoration
            variant="hero"
            className="text-neutral-800 absolute left-1/2 -translate-x-1/2 top-2 sm:top-4 w-[340px] sm:w-[440px] md:w-[500px] z-[5]"
          />

          {/* Central Grayscale Portrait */}
          <div className="hero-stagger hero-portrait relative z-10 w-[360px] sm:w-[440px] md:w-[480px] h-[420px] sm:h-[500px] md:h-[540px] flex items-end justify-center">
            <img
              src={settings.portraitUrl}
              alt={settings.name}
              className="w-full h-full object-contain object-bottom scale-[1.18] origin-bottom grayscale contrast-110 portrait-fade-mask select-none"
            />
          </div>

          {/* Right Floating Bio + CTA */}
          <div className="hero-stagger hero-float-right hidden md:flex flex-col items-start gap-6 absolute right-2 lg:right-6 top-24 bottom-12 justify-between z-30 max-w-[235px]">
            <p className="text-xs sm:text-[13px] leading-relaxed text-neutral-800 font-medium">
              {settings.heroBio}
            </p>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1C1C1C] text-white text-xs font-medium hover:bg-neutral-800 hover:scale-[1.03] active:scale-[0.98] transition shadow-md cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              Get In Touch
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: LOGO MARQUEE */}
      <section className="py-7 sm:py-8 border-y border-black/[0.04] bg-[#F5F5F4] overflow-hidden">
        <div className="animate-marquee items-center">
          {[
            ...MARQUEE_LOGOS,
            ...MARQUEE_LOGOS,
            ...MARQUEE_LOGOS,
            ...MARQUEE_LOGOS,
          ].map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              className="flex items-center justify-center mx-8 sm:mx-12 select-none opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300"
            >
              <img
                src={encodeURI(brand.src)}
                alt={brand.name}
                loading="lazy"
                decoding="async"
                className="h-6 sm:h-7 w-auto max-w-[150px] object-contain"
              />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: MORPH-TO-FULLSCREEN HORIZONTAL PROJECT CAROUSEL */}
      <section className="collage-section relative w-full h-[300vh] sm:h-[330vh] bg-[#F5F5F4]">
        <div className="sticky top-0 w-full h-screen flex items-center justify-center overflow-hidden">
          {/* Rich Field of Varied-size Lime Dots around center dot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[190px] z-10 overflow-visible"
          >
            {/* Left cluster */}
            <span className="collage-satellite-dot absolute left-[6%] sm:left-[12%] top-[44px] w-3 h-3 rounded-full bg-[#98F83B] opacity-70" />
            <span className="collage-satellite-dot absolute left-[13%] sm:left-[19%] top-[98px] w-7 h-7 rounded-full bg-[#A8FA55] opacity-85" />
            <span className="collage-satellite-dot absolute left-[19%] sm:left-[26%] top-[36px] w-5 h-5 rounded-full bg-[#84F426] opacity-80" />
            <span className="collage-satellite-dot absolute left-[25%] sm:left-[32%] top-[118px] w-10 h-10 rounded-full bg-[#98F83B] opacity-90 shadow-xs" />
            <span className="collage-satellite-dot absolute left-[32%] sm:left-[38%] top-[52px] w-4 h-4 rounded-full bg-[#B4FC6E] opacity-85" />
            <span className="collage-satellite-dot absolute left-[37%] sm:left-[42%] top-[128px] w-6 h-6 rounded-full bg-[#84F426] opacity-75" />
            <span className="collage-satellite-dot absolute left-[8%] sm:left-[15%] top-[140px] w-4 h-4 rounded-full bg-[#B4FC6E] opacity-70" />

            {/* Right cluster */}
            <span className="collage-satellite-dot absolute right-[37%] sm:right-[42%] top-[48px] w-5 h-5 rounded-full bg-[#B4FC6E] opacity-85" />
            <span className="collage-satellite-dot absolute right-[31%] sm:right-[37%] top-[124px] w-8 h-8 rounded-full bg-[#98F83B] opacity-90 shadow-xs" />
            <span className="collage-satellite-dot absolute right-[24%] sm:right-[30%] top-[40px] w-11 h-11 rounded-full bg-[#A8FA55] opacity-85" />
            <span className="collage-satellite-dot absolute right-[18%] sm:right-[23%] top-[110px] w-4 h-4 rounded-full bg-[#84F426] opacity-80" />
            <span className="collage-satellite-dot absolute right-[12%] sm:right-[17%] top-[54px] w-6 h-6 rounded-full bg-[#98F83B] opacity-75" />
            <span className="collage-satellite-dot absolute right-[7%] sm:right-[11%] top-[134px] w-3.5 h-3.5 rounded-full bg-[#B4FC6E] opacity-75" />
            <span className="collage-satellite-dot absolute right-[14%] sm:right-[20%] top-[148px] w-5 h-5 rounded-full bg-[#84F426] opacity-70" />
          </div>

          <div
            className="collage-morph-box relative z-20 w-full h-full bg-[#98F83B] flex items-center justify-center overflow-hidden"
            style={{ clipPath: "circle(52px at 50% 86px)" }}
          >

            {/* Fullscreen Horizontal Carousel Stage */}
            <div className="collage-carousel-viewport opacity-0 w-full h-full flex flex-col justify-start pt-8 sm:pt-12 pb-8 sm:pb-10">
              {/* Centered Extra-Large Headline (no subtext) */}
              <div className="w-full px-5 text-center shrink-0">
                <h2 className="font-serif italic text-5xl sm:text-7xl text-neutral-900 tracking-tight leading-none">
                  Recent Works
                </h2>
              </div>

              {/* DESKTOP: Combined MacBook + iPhone Track */}
              <div className="hidden md:flex flex-1 items-center overflow-hidden mt-2">
                <div className="collage-carousel-track-desktop flex items-center gap-16 lg:gap-20 px-[16vw] w-max will-change-transform">
                  {collageProjects.map((proj, index) => (
                    <div
                      key={proj.id}
                      className="group relative w-[68vw] max-w-[900px] flex flex-col shrink-0"
                    >
                      <Link
                        href={`/works/${proj.slug}`}
                        className="block w-full transition-transform duration-300 group-hover:scale-[1.015]"
                      >
                        <DeviceMockupShowcase project={proj} />
                      </Link>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-neutral-900/60">
                              0{index + 1} / 0{collageProjects.length}
                            </span>
                            <h3 className="text-lg font-semibold text-neutral-900">
                              {proj.title}
                            </h3>
                          </div>
                          <p className="text-xs text-neutral-900/75 mt-0.5 max-w-md line-clamp-1">
                            {proj.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {proj.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 rounded-full bg-white/80 text-neutral-900 text-[11px] font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              navigateWithTransition(
                                `/works/${proj.slug}`,
                                proj.title
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#181818] text-white text-xs font-medium hover:bg-neutral-800 transition cursor-pointer"
                          >
                            Detail
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* MOBILE: MacBook slides LEFT + iPhone slides RIGHT (with App Logo below) */}
              <div className="md:hidden flex-1 flex flex-col justify-center gap-4 overflow-hidden mt-2">
                {/* MacBook Track (slides left) */}
                <div className="overflow-hidden w-full">
                  <div className="collage-carousel-track-mobile-mac flex items-start gap-6 px-[7vw] w-max">
                    {collageProjects.map((proj) => (
                      <div
                        key={`mac-${proj.id}`}
                        className="w-[86vw] flex flex-col shrink-0"
                      >
                        <Link href={`/works/${proj.slug}`} className="block w-full">
                          <MacBookProFrame>
                            <ProjectThumbnail project={proj} />
                          </MacBookProFrame>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                {/* iPhone Track (slides right) */}
                <div className="overflow-hidden w-full">
                  <div className="collage-carousel-track-mobile-phone flex items-start gap-8 px-[28vw] w-max will-change-transform">
                    {[...collageProjects].reverse().map((proj) => (
                      <Link
                        key={`phone-${proj.id}`}
                        href={`/works/${proj.slug}`}
                        className="w-[44vw] max-w-[165px] shrink-0 flex flex-col items-center"
                      >
                        <IPhoneFrame className="w-full">
                          <ProjectThumbnail project={proj} compact />
                        </IPhoneFrame>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Skip Button */}
              <div className="w-full px-5 text-center shrink-0 pt-1 pb-2 sm:pb-3">
                <a
                  href="#works"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium hover:bg-neutral-800 hover:scale-[1.03] transition shadow-md"
                >
                  Skip to Selected Works
                  <ArrowRight className="w-3.5 h-3.5 rotate-90" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: INTRO STATEMENT + FLOATING SKILL PILLS */}
      <section className="intro-section relative max-w-6xl mx-auto px-5 sm:px-8 pt-20 pb-8 sm:pt-28 sm:pb-12 overflow-hidden">
        <div className="text-center mb-5">
          <span className="font-serif italic text-xl sm:text-2xl text-neutral-500">
            {settings.introGreeting}
          </span>
        </div>

        <div className="relative max-w-2xl mx-auto text-center">
          <p className="text-2xl sm:text-4xl md:text-[40px] font-medium leading-[1.22] tracking-tight">
            {introWords.map((word, i) => (
              <span key={i} className="intro-word inline-block mr-[0.26em]">
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* Left Floating Skill Pills */}
        <div className="hidden lg:flex flex-col gap-7 absolute left-6 top-1/2 -translate-y-1/2">
          {LEFT_PILLS.map((pill) => (
            <div
              key={pill.label}
              style={{ transform: `rotate(${pill.rotate})` }}
              className="skill-pill-left inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-full shadow-sm border border-black/5 text-xs font-medium text-neutral-800"
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: pill.color }}
              >
                <Zap className="w-3 h-3" />
              </span>
              {pill.label}
            </div>
          ))}
        </div>

        {/* Right Floating Skill Pills */}
        <div className="hidden lg:flex flex-col gap-7 absolute right-6 top-1/2 -translate-y-1/2">
          {RIGHT_PILLS.map((pill) => (
            <div
              key={pill.label}
              style={{ transform: `rotate(${pill.rotate})` }}
              className="skill-pill-right inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-full shadow-sm border border-black/5 text-xs font-medium text-neutral-800"
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: pill.color }}
              >
                <Sparkles className="w-3 h-3" />
              </span>
              {pill.label}
            </div>
          ))}
        </div>

        {/* Mobile Skill Pills */}
        <div className="flex lg:hidden flex-wrap justify-center gap-2.5 mt-8">
          {[...LEFT_PILLS, ...RIGHT_PILLS].map((pill) => (
            <div
              key={pill.label}
              className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-xs border border-black/5 text-xs font-medium"
            >
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: pill.color }}
              >
                <Zap className="w-2.5 h-2.5" />
              </span>
              {pill.label}
            </div>
          ))}
        </div>
      </section>

      {/* Between-section Flight Divider: Intro -> Process (edge-to-edge) */}
      <div className="w-full overflow-hidden flex justify-center py-2 sm:py-4">
        <PaperPlaneDecoration
          variant="intro"
          className="text-neutral-800 w-full min-w-[520px] sm:min-w-[820px] h-[110px] sm:h-[135px]"
        />
      </div>

      {/* SECTION 5: PROCESS ("Here's how it works") */}
      <section
        id="process"
        className="process-section relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 overflow-x-clip"
      >
        <div className="text-center mb-12 sm:mb-16">
          <div className="font-serif italic text-base text-neutral-500 mb-1">
            / Our Projects Explained
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            Here&apos;s how it works
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-4 items-center">
          {/* Ambient Lime Glow behind cards */}
          <div
            aria-hidden="true"
            className="process-glow pointer-events-none absolute -inset-x-6 -inset-y-10 md:-inset-x-28 md:-inset-y-24 opacity-60"
            style={{
              background:
                "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(152,248,59,0.72) 0%, rgba(152,248,59,0.32) 40%, rgba(152,248,59,0) 72%)",
            }}
          />

          {PROCESS_STEPS.map((step, idx) => (
            <React.Fragment key={step.num}>
              <div
                className={`process-card process-card-${idx} relative z-10 bg-[#F9F9F8] hover:bg-white rounded-3xl p-7 sm:p-8 border border-black/[0.06] hover:border-lime-400/70 shadow-sm hover:shadow-xl transition-[background-color,border-color,box-shadow] duration-300 min-h-[240px] sm:min-h-[260px] flex flex-col justify-between`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl sm:text-4xl font-normal text-neutral-800 tracking-tight">
                    {step.num}
                  </span>
                  <span className="text-neutral-800 mt-1" aria-hidden="true">
                    {idx === 0 ? (
                      <Compass className="w-6 h-6 stroke-[1.75]" />
                    ) : idx === 1 ? (
                      <PenTool className="w-6 h-6 stroke-[1.75]" />
                    ) : (
                      <Rocket className="w-6 h-6 stroke-[1.75]" />
                    )}
                  </span>
                </div>
                <div className="mt-8 sm:mt-10">
                  <h3 className="text-xl font-medium text-neutral-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>

              {/* Mobile Vertical Connector anchored inside Card 1->2 and Card 2->3 */}
              {idx < 2 && (
                <div className="md:hidden relative z-20 flex justify-center -my-[76px] pointer-events-none">
                  <svg viewBox="0 0 160 128" fill="none" className="w-40 h-32">
                    <path
                      className="process-connector-mobile"
                      d={
                        idx === 0
                          ? "M 118 14 C 148 36, 144 92, 92 114"
                          : "M 42 14 C 14 42, 86 64, 58 74 C 36 82, 46 46, 110 114"
                      }
                      stroke="#84F426"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={idx === 0 ? 118 : 42}
                      cy="14"
                      r="5"
                      fill="#FFFFFF"
                      stroke="#84F426"
                      strokeWidth="2.8"
                    />
                    <circle
                      cx={idx === 0 ? 92 : 110}
                      cy="114"
                      r="5"
                      fill="#FFFFFF"
                      stroke="#84F426"
                      strokeWidth="2.8"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}

          {/* Desktop Connector 1: 01 Discover -> 02 Design (Top Arc) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 90"
            fill="none"
            className="hidden md:block pointer-events-none absolute z-20 left-[23%] -top-7 w-44 h-24"
          >
            <path
              className="process-connector-desktop"
              d="M 14 74 C 34 16, 118 4, 162 24"
              stroke="#84F426"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="14" cy="74" r="5" fill="#F5F5F4" stroke="#84F426" strokeWidth="2.5" />
            <circle cx="162" cy="24" r="5" fill="#F5F5F4" stroke="#84F426" strokeWidth="2.5" />
          </svg>

          {/* Desktop Connector 2: 02 Design -> 03 Deliver (Looping Curl positioned above "Deliver") */}
          <svg
            aria-hidden="true"
            viewBox="0 0 170 110"
            fill="none"
            className="hidden md:block pointer-events-none absolute z-20 right-[25%] bottom-[92px] w-40 h-28"
          >
            <path
              className="process-connector-desktop"
              d="M 14 48 C 48 64, 88 12, 102 36 C 112 56, 76 68, 74 48 C 72 28, 122 24, 144 68"
              stroke="#84F426"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="14" cy="48" r="5" fill="#F5F5F4" stroke="#84F426" strokeWidth="2.5" />
            <circle cx="144" cy="68" r="5" fill="#F5F5F4" stroke="#84F426" strokeWidth="2.5" />
          </svg>
        </div>
      </section>

      {/* SECTION 6: TECH STACK (ORBITING CIRCLES) */}
      <TechStackOrbit />

      {/* Between-section Flight Divider: Testimonials -> Selected Works (edge-to-edge) */}
      <div className="w-full overflow-hidden flex justify-center py-1 sm:py-3">
        <PaperPlaneDecoration
          variant="selected"
          className="text-neutral-800 w-full min-w-[520px] sm:min-w-[820px] h-[110px] sm:h-[135px]"
        />
      </div>

      {/* SECTION 7: SELECTED WORKS */}
      <section
        id="works"
        className="relative max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-20 overflow-x-clip"
      >
        <div className="text-center mb-12">
          <div className="font-serif italic text-base text-neutral-500 mb-1">
            / Best Projects
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            Selected Works
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          {/* Soft Lime Glow Behind Works */}
          <div
            aria-hidden="true"
            className="works-glow pointer-events-none absolute -inset-x-8 -inset-y-12 md:-inset-x-20 md:-inset-y-16 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse 68% 62% at 50% 50%, rgba(152,248,59,0.55) 0%, rgba(152,248,59,0.22) 40%, rgba(152,248,59,0) 72%)",
            }}
          />

          {projects.slice(0, 4).map((project) => (
            <article key={project.id} className="work-card group relative z-10">
              <button
                type="button"
                onClick={() =>
                  navigateWithTransition(
                    `/works/${project.slug}`,
                    project.title
                  )
                }
                className="work-card-frame block w-full text-left relative aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-black/[0.07] shadow-sm group-hover:shadow-xl transition-shadow duration-300 cursor-pointer"
              >
                <ProjectThumbnail project={project} />

                {/* Hover Detail Overlay */}
                <div className="absolute inset-0 bg-neutral-950/0 group-hover:bg-neutral-950/45 transition-all duration-300 flex items-center justify-center gap-3">
                  <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#98F83B] text-neutral-900 text-xs font-semibold shadow-lg">
                    Detail
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-3.5 px-1">
                <h3 className="text-sm sm:text-base font-medium text-neutral-900">
                  {project.title}
                </h3>
                <div className="flex flex-wrap gap-1.5">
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

        <div className="mt-12 text-center relative z-10">
          <button
            type="button"
            onClick={() => navigateWithTransition("/works", "All Works")}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1C1C1C] text-white text-xs sm:text-sm font-medium hover:bg-neutral-800 hover:scale-[1.03] transition shadow-md cursor-pointer"
          >
            View All Works ({projects.length})
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Between-section Flight Divider: Selected Works -> About (edge-to-edge right->left) */}
      <div className="w-full overflow-hidden flex justify-center py-1 sm:py-3">
        <PaperPlaneDecoration
          variant="works"
          className="text-neutral-800 w-full min-w-[520px] sm:min-w-[820px] h-[110px] sm:h-[135px]"
        />
      </div>

      {/* SECTION 8: ABOUT ("Who Am I — Pushing Boundaries since 2011") */}
      <section
        id="about"
        className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24"
      >
        <div className="text-center mb-12">
          <div className="font-serif italic text-base text-neutral-500 mb-1">
            / Who Am I
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            {settings.aboutHeading}{" "}
            <span className="text-neutral-400 font-normal">
              {settings.aboutMutedYear}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 items-start">
          {/* Dark Portrait Card */}
          <div className="md:col-span-5">
            <div className="relative bg-[#1B1B1B] rounded-2xl overflow-hidden aspect-[4/3.2] flex items-end justify-center p-4 pb-0 shadow-md">
              <img
                src={settings.portraitUrl}
                alt={settings.name}
                className="w-[75%] h-[92%] object-contain object-bottom grayscale contrast-115 select-none"
              />
              <div className="absolute right-4 bottom-4 text-right text-white">
                <div className="text-xs font-semibold">{settings.name}</div>
                <div className="text-[10px] text-neutral-400">
                  {settings.roleTitle}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <SocialLinks socials={settings.socials} variant="icons" />
            </div>
          </div>

          {/* Bio + Experience Table */}
          <div className="md:col-span-7 flex flex-col gap-8">
            <p className="text-sm sm:text-[15px] leading-relaxed text-neutral-600">
              {settings.aboutBio}
            </p>

            <div className="divide-y divide-black/[0.07] border-t border-b border-black/[0.07]">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="py-3.5 grid grid-cols-12 items-center text-xs sm:text-[13px] gap-2"
                >
                  <span className="col-span-5 font-medium text-neutral-900">
                    {exp.role}
                  </span>
                  <span className="col-span-4 text-neutral-500">
                    {exp.company}
                  </span>
                  <span className="col-span-3 text-right text-neutral-600 font-mono text-[11px]">
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigateWithTransition("/about", "About Me")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-black/10 text-xs font-medium text-neutral-900 hover:bg-[#98F83B] hover:border-transparent transition shadow-xs cursor-pointer"
              >
                More About Me &amp; Gallery
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: CTA BANNER ("Let's Make It Happen") */}
      <section className="relative py-20 sm:py-28 text-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #F5F5F4 0%, #A9FB52 48%, #F5F5F4 100%)",
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto px-5">
          <h2 className="text-4xl sm:text-6xl font-medium tracking-tight text-[#141414]">
            {settings.ctaHeading}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-neutral-700 max-w-md mx-auto leading-relaxed">
            {settings.ctaSubtext}
          </p>
          <div className="mt-7">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1C1C1C] text-white text-xs sm:text-sm font-medium hover:bg-neutral-800 hover:scale-[1.03] transition shadow-md cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              Get In Touch
            </button>
          </div>
        </div>
        <div className="w-full overflow-hidden flex justify-center mt-4">
          <PaperPlaneDecoration
            variant="cta"
            className="text-neutral-900 w-full min-w-[520px] sm:min-w-[820px] h-[105px] sm:h-[125px]"
          />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative pt-10 overflow-hidden bg-[#F5F5F4]">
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
              onClick={() => navigateWithTransition("/works", "All Works")}
              className="hover:text-neutral-950 transition cursor-pointer"
            >
              Work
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

        {/* Giant Editorial Wordmark */}
        <div className="w-full text-center select-none pointer-events-none overflow-hidden leading-[0.76]">
          <span className="font-serif italic text-[17vw] sm:text-[15.5vw] tracking-tight text-[#141414] block translate-y-[10%]">
            {settings.name}
          </span>
        </div>
      </footer>

      {/* LIVE PREVIEW MODAL */}
      <LivePreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />

      {/* CONTACT MODAL */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setContactOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-neutral-900">
                  Let&apos;s Work Together
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Direct email: {settings.contactEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {contactSent ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-[#98F83B] text-neutral-900 flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-5 h-5" />
                </div>
                <p className="font-semibold text-neutral-900">Message Ready!</p>
                <p className="text-xs text-neutral-500 mt-1">
                  Thank you for reaching out to {settings.name}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSent(false);
                    setContactOpen(false);
                  }}
                  className="mt-5 px-5 py-2 rounded-full bg-neutral-900 text-white text-xs font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setContactSent(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="John Doe"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="john@company.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Project Brief
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell me about your product, timeline, and goals..."
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#1C1C1C] text-white text-sm font-medium hover:bg-neutral-800 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
