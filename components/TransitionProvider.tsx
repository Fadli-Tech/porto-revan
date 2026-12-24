"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

function RouteWatcher({
  onPathChange,
}: {
  onPathChange: (pathname: string) => void;
}) {
  const pathname = usePathname();
  useEffect(() => {
    onPathChange(pathname);
  }, [pathname, onPathChange]);
  return null;
}

interface TransitionContextValue {
  navigateWithTransition: (href: string, label?: string) => void;
  preloaderDone: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  preloaderDone: false,
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const GREETINGS = [
  "Hello",
  "Halo",
  "Bonjour",
  "Ciao",
  "Hola",
  "Guten tag",
  "こんにちは",
  "Eka Revandi",
];

// Symmetric jelly domes bounded inside viewBox="0 0 100 30" (exact mirror for Enter & Exit)
const TOP_CURVED_D = "M0 30 L100 30 L100 28 Q50 0 0 28 Z";
const TOP_FLAT_D = "M0 30 L100 30 L100 28 Q50 28 0 28 Z";
const BOTTOM_CURVED_D = "M0 0 L100 0 L100 2 Q50 30 0 2 Z";
const BOTTOM_FLAT_D = "M0 0 L100 0 L100 2 Q50 2 0 2 Z";

export function TransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const currentPathRef = useRef("/");

  // Initial Preloader state
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [greetingIndex, setGreetingIndex] = useState(0);

  const preloaderDarkRef = useRef<HTMLDivElement>(null);
  const preloaderLimeRef = useRef<HTMLDivElement>(null);
  const preloaderCurveRef = useRef<SVGPathElement>(null);

  // Page Transition Curtain state (dual-layer: dark + lime)
  const [transitionLabel, setTransitionLabel] = useState("");
  const curtainDarkRef = useRef<HTMLDivElement>(null);
  const curtainLimeRef = useRef<HTMLDivElement>(null);
  const curtainDarkTopCurveRef = useRef<SVGPathElement>(null);
  const curtainLimeTopCurveRef = useRef<SVGPathElement>(null);
  const curtainDarkBottomCurveRef = useRef<SVGPathElement>(null);
  const curtainLimeBottomCurveRef = useRef<SVGPathElement>(null);
  const isTransitioning = useRef(false);
  const transitionIdRef = useRef(0);
  const cleanupWaitRef = useRef<(() => void) | null>(null);

  // Initialize curtain position once via GSAP (never mix inline CSS transform with GSAP yPercent)
  useEffect(() => {
    if (curtainLimeRef.current && curtainDarkRef.current) {
      gsap.set([curtainLimeRef.current, curtainDarkRef.current], {
        yPercent: 125,
        force3D: true,
      });
    }
  }, []);

  // 1. Greeting Preloader with rapid language cycle + Dual-Layer Jelly Curve
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setShowPreloader(false);
      setPreloaderDone(true);
      return;
    }

    let idx = 0;
    let timerId: ReturnType<typeof setTimeout>;

    const stepGreeting = () => {
      if (idx < GREETINGS.length - 1) {
        idx += 1;
        setGreetingIndex(idx);
        const delay = idx === GREETINGS.length - 1 ? 360 : 120;
        timerId = setTimeout(stepGreeting, delay);
      } else {
        const tl = gsap.timeline({
          onComplete: () => {
            setShowPreloader(false);
            setPreloaderDone(true);
          },
        });

        if (preloaderCurveRef.current) {
          tl.to(
            preloaderCurveRef.current,
            {
              attr: { d: BOTTOM_FLAT_D },
              duration: 0.7,
              ease: "power3.inOut",
            },
            0
          );
        }

        if (preloaderDarkRef.current) {
          tl.to(
            preloaderDarkRef.current,
            {
              yPercent: -125,
              duration: 0.75,
              ease: "power3.inOut",
              force3D: true,
            },
            0
          );
        }

        if (preloaderLimeRef.current) {
          tl.to(
            preloaderLimeRef.current,
            {
              yPercent: -125,
              duration: 0.81,
              ease: "power3.inOut",
              force3D: true,
            },
            0.06
          );
        }
      }
    };

    timerId = setTimeout(stepGreeting, 480);
    return () => clearTimeout(timerId);
  }, []);

  // 2. Exit Dual-Layer Jelly Curtain ONLY after the new route & Suspense content finish loading
  const handlePathChange = useCallback((nextPath: string) => {
    currentPathRef.current = nextPath;
    if (!isTransitioning.current) return;

    if (cleanupWaitRef.current) {
      cleanupWaitRef.current();
      cleanupWaitRef.current = null;
    }

    const myTransitionId = ++transitionIdRef.current;
    let cancelled = false;
    let observer: MutationObserver | null = null;
    let safetyTimer: ReturnType<typeof setTimeout> | null = null;
    let rafCheckId = 0;

    const cleanup = () => {
      cancelled = true;
      observer?.disconnect();
      if (safetyTimer) clearTimeout(safetyTimer);
      cancelAnimationFrame(rafCheckId);
    };
    cleanupWaitRef.current = cleanup;

    const runExitCurtain = () => {
      if (cancelled || myTransitionId !== transitionIdRef.current) return;
      cleanup();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (myTransitionId !== transitionIdRef.current) return;

          const targets = [
            curtainDarkRef.current,
            curtainLimeRef.current,
            curtainDarkTopCurveRef.current,
            curtainLimeTopCurveRef.current,
            curtainDarkBottomCurveRef.current,
            curtainLimeBottomCurveRef.current,
          ].filter(Boolean);

          gsap.killTweensOf(targets);

          const tl = gsap.timeline({
            onComplete: () => {
              if (myTransitionId !== transitionIdRef.current) return;
              isTransitioning.current = false;
              if (curtainDarkRef.current && curtainLimeRef.current) {
                gsap.set([curtainDarkRef.current, curtainLimeRef.current], {
                  yPercent: 125,
                  force3D: true,
                });
              }
              if (
                curtainDarkTopCurveRef.current &&
                curtainLimeTopCurveRef.current
              ) {
                gsap.set(
                  [
                    curtainDarkTopCurveRef.current,
                    curtainLimeTopCurveRef.current,
                  ],
                  { attr: { d: TOP_CURVED_D } }
                );
              }
              if (
                curtainDarkBottomCurveRef.current &&
                curtainLimeBottomCurveRef.current
              ) {
                gsap.set(
                  [
                    curtainDarkBottomCurveRef.current,
                    curtainLimeBottomCurveRef.current,
                  ],
                  { attr: { d: BOTTOM_CURVED_D } }
                );
              }
            },
          });

          if (
            curtainDarkBottomCurveRef.current &&
            curtainLimeBottomCurveRef.current
          ) {
            tl.set(
              [
                curtainDarkBottomCurveRef.current,
                curtainLimeBottomCurveRef.current,
              ],
              { attr: { d: BOTTOM_CURVED_D } },
              0
            ).to(
              [
                curtainDarkBottomCurveRef.current,
                curtainLimeBottomCurveRef.current,
              ],
              {
                attr: { d: BOTTOM_FLAT_D },
                duration: 0.48,
                ease: "power3.out",
              },
              0.15
            );
          }

          if (curtainDarkRef.current) {
            tl.to(
              curtainDarkRef.current,
              {
                yPercent: -125,
                duration: 0.62,
                ease: "power3.inOut",
                force3D: true,
              },
              0
            );
          }

          if (curtainLimeRef.current) {
            tl.to(
              curtainLimeRef.current,
              {
                yPercent: -125,
                duration: 0.68,
                ease: "power3.inOut",
                force3D: true,
              },
              0.06
            );
          }
        });
      });
    };

    const waitForAssetsAndExit = () => {
      if (cancelled || myTransitionId !== transitionIdRef.current) return;

      const eagerImgs = Array.from(document.querySelectorAll("img")).filter(
        (img) => img.loading !== "lazy" && !img.complete
      );

      const imgPromises = eagerImgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          })
      );

      const fontsReady =
        document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

      Promise.race([
        Promise.all([fontsReady, ...imgPromises]),
        new Promise<void>((resolve) => setTimeout(resolve, 1400)),
      ]).then(() => {
        runExitCurtain();
      });
    };

    const checkPageReady = () => {
      if (cancelled) return;
      const stillLoading =
        document.querySelector('[data-route-loading="true"]') !== null;
      if (!stillLoading) {
        observer?.disconnect();
        waitForAssetsAndExit();
      }
    };

    observer = new MutationObserver(checkPageReady);
    observer.observe(document.body, { childList: true, subtree: true });

    // Safety fallback so curtain never gets stuck if an external asset stalls
    safetyTimer = setTimeout(runExitCurtain, 4500);

    rafCheckId = requestAnimationFrame(checkPageReady);
  }, []);

  const navigateWithTransition = useCallback(
    (href: string, label?: string) => {
      if (href.startsWith("#")) {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (href === currentPathRef.current || isTransitioning.current) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced || !curtainDarkRef.current || !curtainLimeRef.current) {
        router.push(href);
        return;
      }

      const resolvedLabel =
        label ||
        (href === "/"
          ? "Home"
          : href.includes("/admin")
          ? "Admin CMS"
          : "Project Detail");

      setTransitionLabel(resolvedLabel);
      isTransitioning.current = true;

      const targets = [
        curtainDarkRef.current,
        curtainLimeRef.current,
        curtainDarkTopCurveRef.current,
        curtainLimeTopCurveRef.current,
        curtainDarkBottomCurveRef.current,
        curtainLimeBottomCurveRef.current,
      ].filter(Boolean);
      gsap.killTweensOf(targets);

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
        },
      });

      if (curtainDarkTopCurveRef.current && curtainLimeTopCurveRef.current) {
        tl.set(
          [curtainDarkTopCurveRef.current, curtainLimeTopCurveRef.current],
          { attr: { d: TOP_CURVED_D } },
          0
        ).to(
          [curtainDarkTopCurveRef.current, curtainLimeTopCurveRef.current],
          {
            attr: { d: TOP_FLAT_D },
            duration: 0.48,
            ease: "power3.out",
          },
          0.15
        );
      }

      tl.fromTo(
        curtainLimeRef.current,
        { yPercent: 125, force3D: true },
        { yPercent: 0, duration: 0.62, ease: "power3.inOut", force3D: true },
        0
      ).fromTo(
        curtainDarkRef.current,
        { yPercent: 125, force3D: true },
        { yPercent: 0, duration: 0.68, ease: "power3.inOut", force3D: true },
        0.06
      );
    },
    [router]
  );

  return (
    <TransitionContext.Provider value={{ navigateWithTransition, preloaderDone }}>
      <Suspense fallback={null}>
        <RouteWatcher onPathChange={handlePathChange} />
      </Suspense>
      {children}

      {/* Initial Preloader: Lime trailing layer + Dark main layer with jelly SVG curve */}
      {showPreloader && (
        <>
          <div
            ref={preloaderLimeRef}
            aria-hidden="true"
            className="fixed inset-0 z-[99] bg-[#98F83B] pointer-events-none will-change-transform"
          >
            <svg
              viewBox="0 0 100 30"
              preserveAspectRatio="none"
              className="absolute -bottom-[76px] left-0 w-full h-20 text-[#98F83B] fill-current overflow-visible"
            >
              <path d={BOTTOM_CURVED_D} />
            </svg>
          </div>

          <div
            ref={preloaderDarkRef}
            className="fixed inset-0 z-[100] bg-[#141414] text-white flex items-center justify-center pointer-events-auto will-change-transform"
          >
            <div className="flex items-center gap-3.5 text-3xl sm:text-5xl font-medium tracking-tight">
              <span className="w-2.5 h-2.5 rounded-full bg-[#98F83B]" />
              <span>{GREETINGS[greetingIndex]}</span>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 30"
              preserveAspectRatio="none"
              className="absolute -bottom-[76px] left-0 w-full h-20 text-[#141414] fill-current pointer-events-none overflow-visible"
            >
              <path ref={preloaderCurveRef} d={BOTTOM_CURVED_D} />
            </svg>
          </div>
        </>
      )}

      {/* Route Transition: Lime trailing layer + Dark main layer with symmetric jelly SVG curves */}
      <div
        ref={curtainLimeRef}
        aria-hidden="true"
        className="fixed inset-0 z-[94] bg-[#98F83B] pointer-events-none will-change-transform"
      >
        <svg
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="absolute -top-[76px] left-0 w-full h-20 text-[#98F83B] fill-current overflow-visible"
        >
          <path ref={curtainLimeTopCurveRef} d={TOP_CURVED_D} />
        </svg>
        <svg
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="absolute -bottom-[76px] left-0 w-full h-20 text-[#98F83B] fill-current overflow-visible"
        >
          <path ref={curtainLimeBottomCurveRef} d={BOTTOM_CURVED_D} />
        </svg>
      </div>

      <div
        ref={curtainDarkRef}
        className="fixed inset-0 z-[95] bg-[#141414] text-white flex items-center justify-center pointer-events-none will-change-transform"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="absolute -top-[76px] left-0 w-full h-20 text-[#141414] fill-current overflow-visible"
        >
          <path ref={curtainDarkTopCurveRef} d={TOP_CURVED_D} />
        </svg>
        <div className="flex items-center gap-3 text-2xl sm:text-4xl font-medium tracking-tight">
          <span className="w-2.5 h-2.5 rounded-full bg-[#98F83B]" />
          <span>{transitionLabel}</span>
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          className="absolute -bottom-[76px] left-0 w-full h-20 text-[#141414] fill-current overflow-visible"
        >
          <path ref={curtainDarkBottomCurveRef} d={BOTTOM_CURVED_D} />
        </svg>
      </div>
    </TransitionContext.Provider>
  );
}
