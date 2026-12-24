"use client";

import React from "react";
import { OrbitingCircles } from "@/components/magicui/OrbitingCircles";

function TechBadge({
  label,
  src,
}: {
  label: string;
  src: string;
}) {
  return (
    <div
      title={label}
      aria-label={label}
      className="group relative flex size-full items-center justify-center rounded-full bg-white border border-black/[0.08] shadow-sm hover:shadow-md hover:border-[#84F426] hover:scale-110 transition-all duration-200 p-2.5"
    >
      <img
        src={encodeURI(src)}
        alt={label}
        loading="lazy"
        decoding="async"
        className="size-full object-contain select-none"
      />
      <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#141414] px-2 py-0.5 text-[10px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
        {label}
      </span>
    </div>
  );
}

const OUTER_STACK = [
  {
    name: "Next.js",
    src: "/tech-stack-logo/Next.js Logo - Colored - zonalogo.com.svg",
  },
  {
    name: "React",
    src: "/tech-stack-logo/React Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "TypeScript",
    src: "/tech-stack-logo/TypeScript Logo - Colored - zonalogo.com.svg",
  },
  {
    name: "JavaScript",
    src: "/tech-stack-logo/JavaScript Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "Tailwind CSS",
    src: "/tech-stack-logo/Tailwind CSS Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "Laravel",
    src: "/tech-stack-logo/Laravel Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "PHP",
    src: "/tech-stack-logo/PHP Icon - Colored - zonalogo.com.svg",
  },
];

const INNER_STACK = [
  {
    name: "Supabase",
    src: "/tech-stack-logo/Supabase Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "Google Cloud",
    src: "/tech-stack-logo/Google Cloud Icon - Colored - zonalogo.com.svg",
  },
  {
    name: "AWS",
    src: "/tech-stack-logo/AWS Logo - Colored - zonalogo.com.svg",
  },
  {
    name: "Figma",
    src: "/tech-stack-logo/Figma Symbol - Colored - zonalogo.com.svg",
  },
  {
    name: "Claude AI",
    src: "/tech-stack-logo/Claude AI Icon - Square Colored - zonalogo.com.svg",
  },
  {
    name: "Antigravity",
    src: "/tech-stack-logo/Google Antigravity Logo - Colored - zonalogo.com.svg",
  },
];

export function TechStackOrbit() {
  return (
    <section
      id="tech-stack"
      className="relative max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 overflow-hidden"
    >
      <div className="text-center mb-6 sm:mb-8">
        <div className="font-serif italic text-base text-neutral-500 mb-1">
          / Tech Stack
        </div>
        <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">
          Tools &amp; Technologies
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
          Core stack used to architect, build, and ship production web apps &amp; SaaS products.
        </p>
      </div>

      {/* Orbit Stage */}
      <div className="relative mx-auto flex h-[400px] sm:h-[520px] md:h-[590px] w-full max-w-[660px] items-center justify-center">
        {/* Ambient Lime Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-10 rounded-full opacity-50"
          style={{
            background:
              "radial-gradient(circle, rgba(152,248,59,0.55) 0%, rgba(152,248,59,0) 68%)",
          }}
        />

        {/* Center 1:1 Transparent Character */}
        <div className="relative z-10 flex items-center justify-center">
          <img
            src="/avatar-memoji.png"
            alt="Eka Revandi Avatar"
            className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 aspect-square object-contain drop-shadow-md select-none"
          />
        </div>

        {/* Outer & Inner Orbits (scaled cleanly for mobile, full size on desktop) */}
        <div className="absolute inset-0 flex items-center justify-center scale-[0.68] sm:scale-[0.88] md:scale-100">
          <OrbitingCircles iconSize={58} radius={235} duration={28}>
            {OUTER_STACK.map((item) => (
              <TechBadge key={item.name} label={item.name} src={item.src} />
            ))}
          </OrbitingCircles>

          {/* Inner Orbit (Reverse) */}
          <OrbitingCircles iconSize={50} radius={142} reverse duration={22}>
            {INNER_STACK.map((item) => (
              <TechBadge key={item.name} label={item.name} src={item.src} />
            ))}
          </OrbitingCircles>
        </div>
      </div>

      {/* Compact Stack Legend Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto">
        {[...OUTER_STACK, ...INNER_STACK].map((item) => (
          <span
            key={item.name}
            className="px-3 py-1 rounded-full bg-white border border-black/[0.06] text-[11px] font-medium text-neutral-700 shadow-2xs"
          >
            {item.name}
          </span>
        ))}
      </div>
    </section>
  );
}
