"use client";

import { useEffect, useRef, useState } from "react";
import { EVENT_INFO } from "@/data/event";
import { HeroTitleCanvas } from "@/components/ui/HeroTitleCanvas";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const colorCanvasRef = useRef<HTMLCanvasElement>(null);
  const [mediaReady, setMediaReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setMediaReady(true);
    };

    const onLoad = () => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(activate, { timeout: 1200 });
      } else {
        globalThis.setTimeout(activate, 150);
      }
    };

    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    const el = sectionRef.current;
    el?.addEventListener("pointerenter", activate, { once: true });
    el?.addEventListener("pointerdown", activate, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      el?.removeEventListener("pointerenter", activate);
      el?.removeEventListener("pointerdown", activate);
    };
  }, []);

  useEffect(() => {
    if (mediaReady && videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay may be blocked by browser policy
      });
    }
  }, [mediaReady]);

  useEffect(() => {
    const el = sectionRef.current;
    const reveal = revealLayerRef.current;
    const video = videoRef.current;
    const colorCanvas = colorCanvasRef.current;
    if (!el || !reveal) return;

    const ctx = colorCanvas ? colorCanvas.getContext("2d") : null;

    const drawVideoCover = () => {
      if (!video || !colorCanvas || !ctx || video.readyState < 2) return;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;
      const rect = el.getBoundingClientRect();
      const cw = Math.max(1, Math.round(rect.width));
      const ch = Math.max(1, Math.round(rect.height));
      if (colorCanvas.width !== cw || colorCanvas.height !== ch) {
        colorCanvas.width = cw;
        colorCanvas.height = ch;
      }
      const videoRatio = vw / vh;
      const canvasRatio = cw / ch;
      let sx = 0;
      let sy = 0;
      let sw = vw;
      let sh = vh;
      if (videoRatio > canvasRatio) {
        sw = vh * canvasRatio;
        sx = (vw - sw) * 0.5;
      } else {
        sh = vw / canvasRatio;
        sy = (vh - sh) * 0.5;
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      reveal.style.setProperty("--r", "0px");
      return;
    }

    let x = 50;
    let y = 50;
    let r = 0;
    let targetR = 0;
    let scale = 14;
    let targetScale = 14;
    let raf = 0;
    let inside = false;

    const setPointer = (clientX: number, clientY: number) => {
      const b = el.getBoundingClientRect();
      x = ((clientX - b.left) / b.width) * 100;
      y = ((clientY - b.top) / b.height) * 100;
      inside = true;
      targetR = 64;
      targetScale = 24;
    };

    const render = () => {
      r += (targetR - r) * 0.16;
      scale += (targetScale - scale) * 0.12;
      reveal.style.setProperty("--mx", `${x}%`);
      reveal.style.setProperty("--my", `${y}%`);
      reveal.style.setProperty("--r", `${r}px`);
      if (dispRef.current) {
        dispRef.current.setAttribute("scale", scale.toFixed(1));
      }
      if (r > 0.5) {
        drawVideoCover();
      }
      if (Math.abs(targetR - r) > 0.4 || inside) {
        raf = requestAnimationFrame(render);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      setPointer(e.clientX, e.clientY);
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onLeave = () => {
      inside = false;
      targetR = 0;
      targetScale = 14;
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onDown = (e: PointerEvent) => {
      setPointer(e.clientX, e.clientY);
      targetR = 64;
      targetScale = 28;
      if (!raf) raf = requestAnimationFrame(render);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);

    const pulseTimer = window.setTimeout(() => {
      x = 50;
      y = 50;
      targetR = 64;
      if (!raf) raf = requestAnimationFrame(render);
      window.setTimeout(() => {
        targetR = 0;
        if (!raf) raf = requestAnimationFrame(render);
      }, 900);
    }, 450);

    return () => {
      window.clearTimeout(pulseTimer);
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="SUSTAINOVATE 2027 hero"
      className="relative isolate flex min-h-[calc(100svh-64px)] cursor-crosshair flex-col items-center justify-center overflow-hidden py-10 text-bright sm:py-16 lg:py-20"
    >
      {/* Liquid displacement SVG filter for hero reveal */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="heroLiquidWarp">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02 0.026"
            numOctaves={2}
            seed={7}
            result="warp"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="warp"
            scale={18}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      {/* Foreground media layer: NO z-index stacking isolation so blend modes composite onto #top green gradient */}
      <div
        aria-hidden="true"
        className="hero-v2-stage pointer-events-none absolute inset-0 overflow-hidden"
      >
        <picture className="pointer-events-none absolute inset-0 h-full w-full">
          <source
            media="(max-width: 767px)"
            srcSet="/images/earth-video-poster-mobile.jpg"
          />
          <img
            src="/images/earth-video-poster.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className={`hero-media-video-base absolute inset-0 h-full w-full object-cover object-center ${mediaReady ? "opacity-0" : ""}`}
          />
        </picture>

        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          className="hero-media-video-base absolute inset-0 h-full w-full object-cover object-center"
        >
          {mediaReady && (
            <source src="/media/earth-video.mp4" type="video/mp4" />
          )}
        </video>

        <img
          src="/images/hands-bw.jpg"
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="hero-media-img-base absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Revealed coloured layer: outer blend wrapper isolates mix-blend-mode from SVG filter/clipPath */}
        <div className="hero-reveal-blend pointer-events-none absolute inset-0">
          <div
            ref={revealLayerRef}
            className="absolute inset-0"
            style={{
              clipPath:
                "circle(var(--r, 0px) at var(--mx, 50%) var(--my, 50%))",
              filter: "url(#heroLiquidWarp) saturate(1.15) contrast(1.05)",
            }}
          >
            <canvas
              ref={colorCanvasRef}
              aria-hidden="true"
              className="hero-media-video-reveal absolute inset-0 h-full w-full object-cover object-center"
            />

            {mediaReady && (
              <img
                src="/images/hands-color.jpg"
                alt=""
                loading="lazy"
                decoding="async"
                className="hero-media-img-reveal absolute inset-0 h-full w-full object-cover object-center"
              />
            )}
          </div>
        </div>

        <div className="hero-vignette absolute inset-0" />
      </div>

      {/* Fullscreen edge-to-edge readability scrim over hero stage */}
      <div
        aria-hidden="true"
        className="hero-scrim-overlay pointer-events-none absolute inset-0 z-[5]"
      />

      {/* Center editorial lockup matching KaneCLI */}
      <div className="hero-text-lockup relative z-10 container-page flex flex-col items-center text-center">
        <p className="font-pixel text-xs uppercase tracking-[0.22em] text-muted sm:text-base lg:text-xl">
          WELCOME TO
        </p>

        <div className="mt-2 w-full sm:mt-3">
          <HeroTitleCanvas />
        </div>

        <p className="mt-2 max-w-sm font-plex text-[11px] uppercase tracking-[0.14em] text-muted sm:max-w-none sm:text-sm sm:tracking-[0.2em]">
          by {EVENT_INFO.institution}
        </p>

        <p className="mt-5 max-w-md font-plex text-xs leading-relaxed text-lightgray sm:mt-6 sm:text-sm">
          {EVENT_INFO.tagline}
        </p>

        <p className="mt-4 flex flex-wrap justify-center gap-x-2.5 gap-y-1.5 font-pixel text-[10px] uppercase tracking-[0.14em] text-lime sm:mt-5 sm:gap-x-3 sm:text-sm sm:tracking-[0.2em]">
          <span>{EVENT_INFO.prizePool} PRIZE POOL</span>
          <span aria-hidden="true" className="hidden text-lightgray sm:inline">
            ·
          </span>
          <span>{EVENT_INFO.registrationFee}</span>
          <span aria-hidden="true" className="hidden text-lightgray sm:inline">
            ·
          </span>
          <span>{EVENT_INFO.institutionShort} KANPUR</span>
        </p>

        <div className="mt-6 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 font-plex text-sm sm:mt-7 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
          <a
            href="#register"
            className="inline-flex min-h-11 items-center justify-center bg-bright px-6 font-medium text-ink transition-colors hover:bg-lime"
          >
            Register Now →
          </a>
          <a
            href="#timeline"
            className="inline-flex min-h-11 items-center justify-center border border-lime/80 bg-ink/80 px-6 text-lime transition-colors hover:bg-lime hover:text-ink"
          >
            Explore Timeline
          </a>
        </div>
      </div>
    </section>
  );
}
