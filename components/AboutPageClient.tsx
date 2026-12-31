"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowRight, Award, BookOpen, GraduationCap } from "lucide-react";
import type { CmsData } from "@/lib/cms-types";
import { DennisNavbar } from "./DennisNavbar";
import { SocialLinks } from "./SocialLinks";
import { usePageTransition } from "./TransitionProvider";

gsap.registerPlugin(ScrollTrigger);

export function AboutPageClient({ data }: { data: CmsData }) {
  const { settings, experiences } = data;
  const { navigateWithTransition } = usePageTransition();
  const rootRef = useRef<HTMLDivElement>(null);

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
      gsap.from(".about-stagger", {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.to(".about-hero-glow", {
        yPercent: 25,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".about-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Morph reveal for gallery frames
      gsap.utils.toArray<HTMLElement>(".gallery-morph").forEach((el, idx) => {
        gsap.fromTo(
          el,
          {
            clipPath: "inset(8% 8% 8% 8% round 40px)",
            scale: 0.94,
          },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              end: "top 45%",
              scrub: 0.8,
            },
          }
        );

        // Subtle vertical parallax offset between gallery columns
        gsap.to(el, {
          y: idx % 2 === 0 ? -18 : 18,
          ease: "none",
          scrollTrigger: {
            trigger: ".gallery-grid",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Experience rows reveal
      gsap.from(".exp-row", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".exp-list",
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#F5F5F4] text-[#141414] overflow-x-clip"
    >
      {/* Top Ambient Lime Glow (spans behind transparent navbar without clipping) */}
      <div
        aria-hidden="true"
        className="about-hero-glow pointer-events-none absolute inset-x-0 top-0 h-[440px]"
        style={{
          background:
            "radial-gradient(ellipse 58% 58% at 50% 22%, rgba(152,248,59,0.55) 0%, rgba(152,248,59,0) 72%)",
        }}
      />

      <DennisNavbar brandName={settings.shortName} />

      {/* Hero / Story Opening */}
      <section className="about-hero relative max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-14">

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <div className="about-stagger font-serif italic text-lg text-neutral-600 mb-2">
              / Who Am I
            </div>
            <h1 className="about-stagger text-4xl sm:text-6xl font-medium tracking-tight leading-[1.04]">
              {settings.aboutHeading}{" "}
              <span className="font-serif italic font-normal text-neutral-500">
                {settings.aboutMutedYear}
              </span>
            </h1>
            <p className="about-stagger mt-5 text-sm sm:text-base text-neutral-700 leading-relaxed">
              {settings.aboutBio}
            </p>
            <p className="about-stagger mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
              Saya menjembatani analisis kebutuhan produk, desain skema database
              (PostgreSQL &amp; MySQL), integrasi API, serta antarmuka frontend
              yang bersih—dipercepat dengan workflow AI-assisted development dan
              komunikasi lintas tim.
            </p>

            <div className="about-stagger mt-7">
              <SocialLinks socials={settings.socials} variant="pills" />
            </div>
          </div>

          <div className="about-stagger md:col-span-5">
            <div className="relative bg-[#1B1B1B] rounded-3xl overflow-hidden aspect-[4/4.3] flex items-end justify-center p-4 pb-0 shadow-lg">
              <img
                src={settings.portraitUrl}
                alt={settings.name}
                className="w-[84%] h-[92%] object-contain object-bottom grayscale contrast-115 select-none"
              />
              <div className="absolute right-5 bottom-5 text-right text-white">
                <div className="text-sm font-semibold">{settings.name}</div>
                <div className="text-xs text-neutral-400">
                  {settings.roleTitle}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Photo Gallery with Morph Parallax */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-serif italic text-base text-neutral-500 mb-1">
              / Visual Snapshots
            </div>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-tight">
              Gallery &amp; Highlights
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-sm">
            Potret perjalanan membangun produk, komunitas developer, dan edukasi
            teknologi.
          </p>
        </div>

        <div className="gallery-grid grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: Portrait Studio */}
          <div className="gallery-morph md:col-span-5 bg-[#1B1B1B] rounded-3xl overflow-hidden relative min-h-[300px] flex items-end justify-center p-6 pb-0 shadow-sm">
            <img
              src={settings.portraitUrl}
              alt={`${settings.name} portrait`}
              className="w-[78%] h-[88%] object-contain object-bottom grayscale contrast-110 select-none"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] text-white font-medium">
              Universitas Pamulang &apos;27
            </div>
          </div>

          {/* Card 2: Google Student Ambassador Highlight */}
          <div className="gallery-morph md:col-span-4 bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-7 flex flex-col justify-between min-h-[300px] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#98F83B] text-neutral-900 text-[11px] font-semibold">
                Top 100 / 12,000
              </span>
              <Award className="w-5 h-5 text-neutral-400" />
            </div>
            <div className="my-6 flex justify-center">
              <img
                src="/avatar-memoji.png"
                alt="Eka Revandi 3D Avatar"
                className="w-28 h-28 object-contain drop-shadow-md select-none"
              />
            </div>
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                Google Student Ambassador
              </h3>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                Membawakan workshop Gemini AI untuk 100+ peserta dan diundang ke
                delegasi resmi kantor Google.
              </p>
            </div>
          </div>

          {/* Card 3: Community & Teaching */}
          <div className="gallery-morph md:col-span-3 bg-[#98F83B] rounded-3xl p-6 sm:p-7 flex flex-col justify-between min-h-[300px] text-neutral-900 shadow-xs">
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-800/70">
              Impact
            </div>
            <div className="space-y-4 my-4">
              <div>
                <div className="text-3xl font-semibold tracking-tight">10+</div>
                <div className="text-xs text-neutral-800">
                  Client web apps via jurukode.id
                </div>
              </div>
              <div>
                <div className="text-3xl font-semibold tracking-tight">
                  9.2K+
                </div>
                <div className="text-xs text-neutral-800">
                  TikTok IT education followers
                </div>
              </div>
            </div>
            <div className="text-[11px] font-medium text-neutral-800">
              GDG &amp; AWSUG Jakarta Active Member
            </div>
          </div>
        </div>
      </section>

      {/* Experience Timeline */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="mb-10">
          <div className="font-serif italic text-base text-neutral-500 mb-1">
            / Career &amp; Leadership
          </div>
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
            Experience
          </h2>
        </div>

        <div className="exp-list divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="exp-row py-5 grid grid-cols-1 sm:grid-cols-12 items-center gap-2 hover:bg-white/70 px-3 -mx-3 rounded-xl transition-colors"
            >
              <div className="sm:col-span-5 font-medium text-base text-neutral-900">
                {exp.role}
              </div>
              <div className="sm:col-span-4 text-sm text-neutral-600">
                {exp.company}
              </div>
              <div className="sm:col-span-3 sm:text-right font-mono text-xs text-neutral-500">
                {exp.period}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-7 border border-black/[0.06] shadow-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-full bg-[#98F83B] flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-neutral-900" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Education
              </h3>
            </div>
            <div className="text-sm font-semibold text-neutral-900">
              Universitas Pamulang — South Tangerang
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              Bachelor of Informatics Engineering • Sep 2023 – Expected Jul 2027
            </div>
            <div className="mt-3 inline-block px-3 py-1 rounded-full bg-neutral-100 text-xs font-mono text-neutral-700">
              GPA: 3.00 / 4.00
            </div>
            <p className="mt-4 text-xs text-neutral-600 leading-relaxed">
              Relevant coursework: Data Structures &amp; Algorithms, Software
              Engineering, Web Programming, Database Management, Cloud
              Computing, Artificial Intelligence.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-black/[0.06] shadow-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-full bg-[#1C1C1C] flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-[#98F83B]" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Certifications
              </h3>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-700">
              <li>• Google UX Design — Google Career Certificates</li>
              <li>• Gemini Certified Educator — Google</li>
              <li>• Google Student Ambassador Graduate 2025 — Google</li>
              <li>• College English Prep — University of North Texas</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 text-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #F5F5F4 0%, #A9FB52 48%, #F5F5F4 100%)",
          }}
        />
        <div className="relative z-10 max-w-xl mx-auto px-5">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">
            {settings.ctaHeading}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-neutral-700 leading-relaxed">
            {settings.ctaSubtext}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateWithTransition("/contact", "Contact")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1C1C] text-white text-xs sm:text-sm font-medium hover:bg-neutral-800 transition shadow-md cursor-pointer"
            >
              Get In Touch
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateWithTransition("/works", "All Works")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-neutral-900 text-xs sm:text-sm font-medium hover:bg-neutral-100 transition shadow-xs cursor-pointer"
            >
              Explore Works
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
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
        <div className="w-full text-center select-none pointer-events-none overflow-hidden leading-[0.76]">
          <span className="font-serif italic text-[17vw] sm:text-[15.5vw] tracking-tight text-[#141414] block translate-y-[10%]">
            {settings.name}
          </span>
        </div>
      </footer>
    </div>
  );
}
