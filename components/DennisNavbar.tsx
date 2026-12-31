"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { usePageTransition } from "./TransitionProvider";

interface DennisNavbarProps {
  brandName: string;
  onOpenContact?: () => void;
}

export function DennisNavbar({ brandName, onOpenContact }: DennisNavbarProps) {
  const pathname = usePathname();
  const { navigateWithTransition } = usePageTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const limeLayerRef = useRef<HTMLDivElement>(null);
  const darkDrawerRef = useRef<HTMLElement>(null);
  const limeCurveRef = useRef<SVGPathElement>(null);
  const darkCurveRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // GSAP Smooth Jelly Drawer Open / Close from right screen edge
  const hasInteracted = useRef(false);

  // Initialize off-screen once on mount (works cleanly with React StrictMode)
  useEffect(() => {
    if (!limeLayerRef.current || !darkDrawerRef.current) return;
    gsap.set([limeLayerRef.current, darkDrawerRef.current], {
      xPercent: 145,
    });
  }, []);

  useEffect(() => {
    if (!hasInteracted.current) return;
    if (
      !limeLayerRef.current ||
      !darkDrawerRef.current ||
      !limeCurveRef.current ||
      !darkCurveRef.current
    ) {
      return;
    }

    const curvedD = "M200 0 L200 1000 Q-190 500 200 0 Z";
    const flatD = "M200 0 L200 1000 Q200 500 200 0 Z";

    gsap.killTweensOf([
      limeLayerRef.current,
      darkDrawerRef.current,
      limeCurveRef.current,
      darkCurveRef.current,
    ]);

    if (drawerOpen) {
      const tl = gsap.timeline();
      tl.set([limeCurveRef.current, darkCurveRef.current], {
        attr: { d: curvedD },
      })
        .fromTo(
          limeLayerRef.current,
          { xPercent: 145 },
          { xPercent: 0, duration: 0.85, ease: "power4.out" },
          0
        )
        .fromTo(
          darkDrawerRef.current,
          { xPercent: 145 },
          { xPercent: 0, duration: 0.92, ease: "power4.out" },
          0.07
        )
        .to(
          limeCurveRef.current,
          {
            attr: { d: flatD },
            duration: 0.95,
            ease: "power3.out",
          },
          0.32
        )
        .to(
          darkCurveRef.current,
          {
            attr: { d: flatD },
            duration: 1.0,
            ease: "power3.out",
          },
          0.36
        );
    } else {
      const tl = gsap.timeline();
      tl.to(
        [darkCurveRef.current, limeCurveRef.current],
        { attr: { d: curvedD }, duration: 0.35, ease: "power2.inOut" },
        0
      )
        .to(
          darkDrawerRef.current,
          { xPercent: 145, duration: 0.65, ease: "power3.inOut" },
          0.04
        )
        .to(
          limeLayerRef.current,
          { xPercent: 145, duration: 0.7, ease: "power3.inOut" },
          0.1
        );
    }
  }, [drawerOpen]);

  const openDrawer = () => {
    hasInteracted.current = true;
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    hasInteracted.current = true;
    setDrawerOpen(false);
  };

  const toggleDrawer = () => {
    hasInteracted.current = true;
    setDrawerOpen((v) => !v);
  };

  const goTo = (href: string, label: string) => {
    closeDrawer();
    if (href === "/contact" && onOpenContact && pathname === "/") {
      navigateWithTransition(href, label);
      return;
    }
    navigateWithTransition(href, label);
  };

  const navItems = [
    { num: "01", label: "Home", href: "/" },
    { num: "02", label: "Work", href: "/works" },
    { num: "03", label: "About", href: "/about" },
    { num: "04", label: "Contact", href: "/contact" },
  ];

  return (
    <>
      {/* Top Dennis-Style Navbar */}
      <header className="relative z-40 max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between">
        {/* Left: Clean Brand Name */}
        <button
          type="button"
          onClick={() => goTo("/", "Home")}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#141414] tracking-tight cursor-pointer"
        >
          <span className="inline-block transition-transform duration-500 group-hover:rotate-[360deg]">
            ©
          </span>
          <span className="font-serif italic text-2xl sm:text-[26px] leading-none">
            {brandName}
          </span>
        </button>

        {/* Right: Desktop Inline Links with active/hover dot */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#141414]">
          {[
            { label: "Work", href: "/works" },
            { label: "About", href: "/about" },
            { label: "Contact", href: "/contact" },
          ].map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => goTo(item.href, item.label)}
                className="group relative py-1 cursor-pointer"
              >
                <span>{item.label}</span>
                <span
                  className={`absolute left-1/2 -bottom-1 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#141414] transition-transform duration-200 ${
                    isActive
                      ? "scale-100"
                      : "scale-0 group-hover:scale-100"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger (clean text, no green dot or dark capsule) */}
        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open navigation menu"
          className="md:hidden inline-flex items-center gap-1.5 text-sm font-medium text-[#141414] hover:opacity-70 transition cursor-pointer"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#141414]" />
          Menu
        </button>
      </header>

      {/* Floating Magnetic Menu Button (always above drawer at z-[60]) */}
      <button
        type="button"
        onClick={toggleDrawer}
        aria-label="Toggle floating menu"
        className={`fixed top-6 right-6 z-[60] w-13 h-13 rounded-full flex items-center justify-center shadow-xl transition-transform duration-300 cursor-pointer ${
          drawerOpen
            ? "bg-[#98F83B] text-[#141414] scale-100"
            : scrolled
            ? "bg-[#1C1C1C] text-white hover:bg-[#98F83B] hover:text-[#141414] scale-100"
            : "scale-0 pointer-events-none"
        }`}
      >
        {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Dual-Layer Elastic Jelly Slide-Out Drawer (no dark backdrop, no fade) */}
      <div
        className={`fixed inset-0 z-50 bg-transparent overflow-hidden ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        onClick={closeDrawer}
      >
        {/* Lime-green trailing layer */}
        <div
          ref={limeLayerRef}
          aria-hidden="true"
          className="fixed top-0 right-0 h-full w-full max-w-md bg-[#98F83B] pointer-events-none"
        >
          <svg
            viewBox="0 0 200 1000"
            preserveAspectRatio="none"
            className="absolute top-0 -left-[138px] h-full w-[140px] text-[#98F83B] fill-current overflow-visible"
          >
            <path ref={limeCurveRef} d="M200 0 L200 1000 Q-190 500 200 0 Z" />
          </svg>
        </div>

        {/* Main dark drawer */}
        <aside
          ref={darkDrawerRef}
          onClick={(e) => e.stopPropagation()}
          className="fixed top-0 right-0 h-full w-full max-w-md bg-[#1C1D20] text-white p-8 sm:p-12 flex flex-col justify-between"
        >
          {/* Elastic Curved Left Edge SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 1000"
            preserveAspectRatio="none"
            className="absolute top-0 -left-[138px] h-full w-[140px] text-[#1C1D20] fill-current pointer-events-none overflow-visible"
          >
            <path ref={darkCurveRef} d="M200 0 L200 1000 Q-190 500 200 0 Z" />
          </svg>

          <div>
            <div className="font-serif italic text-base text-neutral-400 pb-4 border-b border-white/10">
              / Navigation
            </div>

            <nav className="flex flex-col divide-y divide-white/10 border-b border-white/10">
              {navItems.map((item) => (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => goTo(item.href, item.label)}
                  className="group py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-neutral-500 group-hover:text-[#98F83B] transition-colors">
                      {item.num}
                    </span>
                    <span className="text-2xl sm:text-3xl font-normal tracking-tight text-white group-hover:text-[#98F83B] transition-colors">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-neutral-500 group-hover:text-[#98F83B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>© {brandName}</span>
              <span>Product Designer</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
