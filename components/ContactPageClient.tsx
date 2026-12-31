"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { Check, Copy, Mail, MapPin, Phone, Send } from "lucide-react";
import type { CmsData } from "@/lib/cms-types";
import { DennisNavbar } from "./DennisNavbar";
import { SocialLinks } from "./SocialLinks";
import { usePageTransition } from "./TransitionProvider";

const TOPICS = [
  "Internship",
  "Full-time Role",
  "Freelance / jurukode.id",
  "Collaboration",
];

export function ContactPageClient({ data }: { data: CmsData }) {
  const { settings } = data;
  const { navigateWithTransition } = usePageTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    if (!prefersReduced) {
      const ctx = gsap.context(() => {
        gsap.from(".contact-stagger", {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      }, rootRef);

      return () => {
        ctx.revert();
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    }

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[${selectedTopic}] Inquiry from ${name}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${selectedTopic}\n\n${message}`
    );
    window.open(
      `mailto:${settings.contactEmail}?subject=${subject}&body=${body}`,
      "_blank"
    );
    setSent(true);
  };

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#F5F5F4] text-[#141414] overflow-x-clip"
    >
      {/* Top Ambient Lime Glow (spans behind transparent navbar without clipping) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse 58% 58% at 50% 22%, rgba(152,248,59,0.52) 0%, rgba(152,248,59,0) 72%)",
        }}
      />

      <DennisNavbar brandName={settings.shortName} />

      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-24">

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <div className="contact-stagger font-serif italic text-lg text-neutral-600 mb-2">
              / Get In Touch
            </div>

            <h1 className="contact-stagger text-4xl sm:text-6xl font-medium tracking-tight leading-[1.04]">
              Let&apos;s{" "}
              <span className="font-serif italic font-normal">work</span>{" "}
              together.
            </h1>

            <p className="contact-stagger mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
              {settings.ctaSubtext}
            </p>

            {/* Direct Info */}
            <div className="contact-stagger mt-8 space-y-4">
              <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-black/[0.06] shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#98F83B] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-neutral-900" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-neutral-400">Email</div>
                    <div className="text-xs sm:text-sm font-medium text-neutral-900 truncate">
                      {settings.contactEmail}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-800 transition shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-3">
                  <Phone className="w-4 h-4 text-neutral-400 shrink-0" />
                  <div>
                    <div className="text-[11px] text-neutral-400">Phone</div>
                    <div className="text-xs font-medium text-neutral-900">
                      +62 888 6340 076
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                  <div>
                    <div className="text-[11px] text-neutral-400">Location</div>
                    <div className="text-xs font-medium text-neutral-900">
                      Tangerang, Indonesia
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-stagger mt-6">
              <SocialLinks socials={settings.socials} variant="pills" />
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="contact-stagger lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-black/[0.06] shadow-sm">
            {sent ? (
              <div className="py-14 text-center">
                <div className="w-14 h-14 rounded-full bg-[#98F83B] text-neutral-900 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-semibold text-neutral-900">
                  Draft Email Dibuka!
                </h2>
                <p className="text-xs sm:text-sm text-neutral-500 mt-2 max-w-sm mx-auto">
                  Terima kasih sudah menghubungi {settings.name}. Jika aplikasi
                  email tidak terbuka otomatis, Anda dapat menyalin email{" "}
                  <span className="font-medium text-neutral-800">
                    {settings.contactEmail}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-2.5">
                    What are you looking for?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedTopic(topic)}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                          selectedTopic === topic
                            ? "bg-[#98F83B] text-neutral-900 font-semibold"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Your Name
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-2xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@company.com"
                      className="w-full px-4 py-3 rounded-2xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Message / Brief
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ceritakan tentang peran, project, atau timeline yang Anda butuhkan..."
                    className="w-full px-4 py-3 rounded-2xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#1C1C1C] text-white text-sm font-medium hover:bg-neutral-800 transition shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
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
              onClick={() => navigateWithTransition("/works", "All Works")}
              className="hover:text-neutral-950 transition cursor-pointer"
            >
              Work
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
