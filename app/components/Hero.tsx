"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // Headline refs
  const headlineMouseRef = useRef<HTMLDivElement>(null);
  const headlineScrollRef = useRef<HTMLDivElement>(null);
  const headlineLineRef = useRef<HTMLSpanElement>(null);

  // Player cutout refs
  const playerMouseRef = useRef<HTMLDivElement>(null);
  const playerScrollRef = useRef<HTMLDivElement>(null);
  const playerMaskRef = useRef<HTMLDivElement>(null);

  // Floating cards refs
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const uiFadeRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const rootEl = rootRef.current;
    const pinEl = pinStageRef.current;
    if (!rootEl || !pinEl) return;

    const ctx = gsap.context(() => {
      // ১. পেজ লোড অ্যানিমেশন (Load Choreography)
      const loadTl = gsap.timeline({ defaults: { ease: "power4.out" } });

      loadTl
        .fromTo(
          headlineLineRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9 },
          0.1
        )
        .fromTo(
          playerMaskRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", y: 50, opacity: 0.9 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            duration: 1.05,
            onComplete: () => {
              if (playerMaskRef.current) {
                playerMaskRef.current.style.clipPath = "none";
              }
            },
          },
          0.2
        )
        .fromTo(
          cardRefs.current.filter(Boolean),
          { scale: 0.75, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: "back.out(1.4)",
          },
          0.35
        )
        .fromTo(
          uiFadeRefs.current.filter(Boolean),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.1 },
          0.55
        );

      // ২. ফ্লোটিং কার্ডগুলোর হালকা নড়াচড়া (Continuous Floating Bob)
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        gsap.to(card, {
          y: i % 2 === 0 ? -12 : 12,
          rotation: i % 2 === 0 ? 2 : -2,
          duration: 2.8 + i * 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // ৩. স্ক্রল পিন ও প্যারালাক্স অ্যানিমেশন (ScrollTrigger)
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: pinEl,
          pin: true,
          start: "top top",
          end: "+=700",
          scrub: 0.7,
        },
      });

      scrollTl
        .to(bgRef.current, { scale: 1.12, ease: "none" }, 0)
        .to(playerScrollRef.current, { scale: 1.08, y: 16, ease: "none" }, 0)
        .to(
          headlineScrollRef.current,
          { y: -35, scale: 1.04, opacity: 0.35, ease: "none" },
          0
        );

      // ৪. ডেস্কটপে মাউস প্যারালাক্স (Mouse Move Parallax)
      if (window.matchMedia("(min-width: 768px)").matches) {
        const hX = gsap.quickTo(headlineMouseRef.current, "x", {
          duration: 0.6,
          ease: "power2.out",
        });
        const hY = gsap.quickTo(headlineMouseRef.current, "y", {
          duration: 0.6,
          ease: "power2.out",
        });
        const pX = gsap.quickTo(playerMouseRef.current, "x", {
          duration: 0.55,
          ease: "power2.out",
        });
        const pY = gsap.quickTo(playerMouseRef.current, "y", {
          duration: 0.55,
          ease: "power2.out",
        });

        const onMove = (e: MouseEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          hX(-nx * 18);
          hY(-ny * 10);
          pX(nx * 14);
          pY(ny * 8);
        };

        window.addEventListener("mousemove", onMove, { passive: true });
        return () => window.removeEventListener("mousemove", onMove);
      }
    }, rootEl);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative w-full overflow-x-clip bg-[#071a12]">
      <section
        ref={pinStageRef}
        className="relative h-[100svh] w-full overflow-hidden"
      >
        {/* LAYER 1: Background Turf Field Image (Next.js Image) */}
        <div
          ref={bgRef}
          className="absolute inset-0 z-[1] origin-center will-change-transform"
        >
          <Image
            src="/turf-field.jpg.jpeg"
            alt="Football Turf Field"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Dark overlay so headline & player pop */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-[#071a12]" />
        </div>

        {/* LAYER 2: Floating Turf Info Cards (Behind Headline & Player) */}
        <div className="pointer-events-none absolute inset-0 z-[10] hidden md:block">
          <div
            ref={(el) => {
              cardRefs.current[0] = el;
            }}
            className="absolute left-[8%] top-[24%] rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white backdrop-blur-md shadow-xl"
          >
            <p className="text-xs text-emerald-300 font-semibold">Live Slot</p>
            <p className="text-sm font-bold">সন্ধ্যা ৬:০০ - ৭:০০</p>
          </div>

          <div
            ref={(el) => {
              cardRefs.current[1] = el;
            }}
            className="absolute right-[9%] top-[28%] rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white backdrop-blur-md shadow-xl"
          >
            <p className="text-xs text-emerald-300 font-semibold">
              Instant Booking
            </p>
            <p className="text-sm font-bold">No Double Booking</p>
          </div>
        </div>

        {/* LAYER 3: Big Centered Headline (Behind Player Cutout) */}
        <div className="pointer-events-none absolute inset-x-0 top-[22%] sm:top-[20%] z-[20] flex justify-center px-4 text-center">
          <div ref={headlineMouseRef} className="will-change-transform">
            <div
              ref={headlineScrollRef}
              className="will-change-[transform,opacity]"
            >
              <h1 className="overflow-hidden pb-2 text-4xl sm:text-6xl md:text-8xl font-extrabold uppercase tracking-tight leading-[1.05] text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
                <span
                  ref={headlineLineRef}
                  className="inline-block bg-gradient-to-b from-white via-emerald-50 to-emerald-300/80 bg-clip-text text-transparent will-change-transform"
                >
                  খেলার মাঠ book করো মিনিটেই
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* LAYER 4: Player Cutout (Next.js Image, In Front of Headline, Flush to Bottom) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[30] flex justify-center">
          <div ref={playerMouseRef} className="will-change-transform">
            <div
              ref={playerScrollRef}
              className="origin-bottom will-change-transform"
            >
              <div
                ref={playerMaskRef}
                className="relative h-[62svh] sm:h-[70svh] md:h-[78svh] will-change-[clip-path,transform,opacity]"
              >
                <Image
                  src="/player-cutout.png.png"
                  alt="Football Player"
                  width={800}
                  height={1000}
                  priority
                  sizes="(max-width: 768px) 80vw, 45vw"
                  className="h-full w-auto max-w-none select-none object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 5: Bottom Gradient Blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[22svh]"
          style={{
            background:
              "linear-gradient(to top, #071a12 0%, rgba(7,26,18,0.65) 55%, transparent 100%)",
          }}
        />

        {/* LAYER 6: Bottom-Left CTA & Bottom-Right Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-8 z-[45] mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-5 sm:px-10">
          {/* Bottom-Left CTA */}
          <div
            ref={(el) => {
              uiFadeRefs.current[0] = el;
            }}
            className="pointer-events-auto"
          >
            <a
              href="#turfs"
              className="group inline-flex items-center gap-3 rounded-full bg-emerald-500 py-2.5 pl-6 pr-2.5 text-sm font-bold text-slate-950 shadow-[0_14px_34px_rgba(16,185,129,0.35)] transition-all duration-300 hover:bg-emerald-400"
            >
              <span>মাঠ দেখো</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-emerald-700 transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </div>

          {/* Bottom-Right Caption */}
          <div
            ref={(el) => {
              uiFadeRefs.current[1] = el;
            }}
            className="max-w-[180px] sm:max-w-[280px] text-right"
          >
            <p className="text-xs sm:text-sm font-medium leading-snug text-emerald-50/90">
              মাঠ খোঁজো, সময় বেছে নাও, online-এ payment করো।
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}