"use client";

import React, { useId } from "react";

interface FlightDecorationProps {
  variant?: "hero" | "intro" | "works" | "selected" | "cta";
  className?: string;
}

const CONFIG: Record<
  NonNullable<FlightDecorationProps["variant"]>,
  { viewBox: string; d: string; start: string }
> = {
  // Hero: enters from bottom-left edge, sweeps behind shoulders, weaves behind head, loops out upper-right
  hero: {
    viewBox: "0 0 420 320",
    d: "M -95 455 C -95 345, -15 268, 130 250 C 265 234, 368 220, 360 178 C 375 120, 62 182, 54 108 C 46 42, 268 68, 288 26 C 300 4, 248 8, 264 32 C 282 56, 355 30, 395 18",
    start: "translate(-95, 455)",
  },
  // Intro -> Process: enters from left screen edge, double-loop in center
  intro: {
    viewBox: "0 0 800 130",
    d: "M -15 88 C 120 88, 260 28, 310 28 C 348 28, 326 88, 286 78 C 254 70, 278 24, 348 54 C 418 84, 495 30, 520 30 C 544 30, 528 74, 496 66 C 470 60, 505 30, 585 48 C 635 60, 675 44, 710 34",
    start: "translate(-15, 88)",
  },
  // Testimonials -> Selected Works: enters from left screen edge, dips & loops right-of-center
  selected: {
    viewBox: "0 0 800 130",
    d: "M -15 24 C 110 24, 210 92, 330 78 C 430 66, 495 38, 520 62 C 540 82, 498 98, 484 74 C 472 52, 525 34, 595 58 C 635 72, 665 64, 695 52",
    start: "translate(-15, 24)",
  },
  // Selected Works -> About: enters from RIGHT screen edge, flies right -> left with two loops
  works: {
    viewBox: "0 0 800 130",
    d: "M 815 40 C 690 40, 575 88, 505 74 C 468 66, 486 30, 514 42 C 538 52, 512 94, 445 76 C 378 58, 315 28, 285 48 C 262 64, 294 94, 314 74 C 330 58, 282 34, 210 56 C 165 70, 130 66, 98 58",
    start: "translate(815, 40)",
  },
  // CTA: enters from left edge, single loop, launches upward
  cta: {
    viewBox: "0 0 800 130",
    d: "M -15 92 C 130 92, 260 44, 315 62 C 345 72, 326 102, 298 88 C 276 76, 304 34, 385 46 C 465 58, 545 38, 625 28",
    start: "translate(-15, 92)",
  },
};

export function PaperPlaneDecoration({
  variant = "hero",
  className = "",
}: FlightDecorationProps) {
  const maskId = useId().replace(/:/g, "");
  const { viewBox, d, start } = CONFIG[variant];
  const isHero = variant === "hero";

  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio={isHero ? "xMidYMid meet" : "xMidYMid slice"}
      fill="none"
      className={`flight-decoration pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <mask id={maskId}>
          <path
            className="flight-mask-path"
            d={d}
            stroke="white"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </mask>
      </defs>

      {/* Dashed trail revealed behind the moving icon */}
      <path
        className="flight-path"
        d={d}
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeLinecap="round"
        opacity="0.5"
        mask={`url(#${maskId})`}
      />

      {/* Moving icon centered at (0,0) with vibrant lime-green fill */}
      <g className="flight-mover" transform={start}>
        {variant === "intro" ? (
          /* 4-point Sparkle / Star */
          <path
            d="M 0 -13 L 3.5 -3.5 L 13 0 L 3.5 3.5 L 0 13 L -3.5 3.5 L -13 0 L -3.5 -3.5 Z"
            fill="#98F83B"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ) : variant === "selected" ? (
          /* Sleek Lime Design Cursor Arrow */
          <path
            d="M -10 -8.5 L 12 0 L -10 8.5 L -5 0 Z"
            fill="#98F83B"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ) : (
          /* Folded Lime Paper Airplane pointing +X */
          <g>
            <path
              d="M -15 -10 L 16 0 L -15 10 L -9 0 Z"
              fill="#98F83B"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M 16 0 L -9 0"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
