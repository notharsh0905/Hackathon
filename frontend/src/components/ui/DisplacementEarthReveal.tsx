"use client";

import { useEffect, useId, useRef, useState } from "react";

interface DisplacementEarthRevealProps {
  dirtySrc: string;
  cleanSrc: string;
  videoCleanSrc?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  circularMask?: boolean;
  eager?: boolean;
}

export function DisplacementEarthReveal({
  dirtySrc,
  cleanSrc,
  videoCleanSrc,
  alt,
  className = "mx-auto w-60 sm:w-64",
  aspectClassName = "aspect-square",
  circularMask = false,
  eager = false,
}: DisplacementEarthRevealProps) {
  const uid = useId().replace(/:/g, "");
  const filterId = `liquidWarp-${uid}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const [cleanReady, setCleanReady] = useState(eager);

  useEffect(() => {
    if (cleanReady) return;
    const container = containerRef.current;
    if (!container) return;

    const enable = () => setCleanReady(true);
    container.addEventListener("pointerenter", enable, { once: true });
    container.addEventListener("pointerdown", enable, { once: true });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          enable();
        }
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      container.removeEventListener("pointerenter", enable);
      container.removeEventListener("pointerdown", enable);
    };
  }, [cleanReady]);

  useEffect(() => {
    const container = containerRef.current;
    const revealLayer = revealLayerRef.current;
    if (!container || !revealLayer) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      revealLayer.style.setProperty("--r", "0px");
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
      const b = container.getBoundingClientRect();
      x = ((clientX - b.left) / b.width) * 100;
      y = ((clientY - b.top) / b.height) * 100;
      inside = true;
      targetR = 64;
      targetScale = 24;
    };

    const render = () => {
      r += (targetR - r) * 0.16;
      scale += (targetScale - scale) * 0.12;
      revealLayer.style.setProperty("--mx", `${x}%`);
      revealLayer.style.setProperty("--my", `${y}%`);
      revealLayer.style.setProperty("--r", `${r}px`);
      if (dispRef.current) {
        dispRef.current.setAttribute("scale", scale.toFixed(1));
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

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointerdown", onDown);

    const pulseTimer = window.setTimeout(() => {
      x = 50;
      y = 50;
      targetR = 64;
      if (!raf) raf = requestAnimationFrame(render);
      window.setTimeout(() => {
        targetR = 0;
        if (!raf) raf = requestAnimationFrame(render);
      }, 900);
    }, 500);

    return () => {
      window.clearTimeout(pulseTimer);
      if (raf) cancelAnimationFrame(raf);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <figure className={className}>
      {/* Per-instance liquid displacement SVG filter */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id={filterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.022 0.028"
            numOctaves={2}
            seed={5}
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

      <div
        ref={containerRef}
        role="img"
        aria-label={alt}
        className={`relative mx-auto w-full cursor-crosshair overflow-hidden ${aspectClassName}`}
        style={
          circularMask
            ? {
                WebkitMaskImage:
                  "radial-gradient(circle, black 50%, transparent 70%)",
                maskImage:
                  "radial-gradient(circle, black 50%, transparent 70%)",
              }
            : undefined
        }
      >
        {/* Base uncoloured / dirty layer */}
        {videoCleanSrc ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            className="pointer-events-none absolute inset-0 h-full w-full object-cover grayscale contrast-125 brightness-75"
          >
            <source src={videoCleanSrc} type="video/mp4" />
          </video>
        ) : (
          <img
            src={dirtySrc}
            alt=""
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        )}

        {/* Revealed coloured / clean layer with liquid-warp radial displacement */}
        <div
          ref={revealLayerRef}
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: "circle(var(--r, 0px) at var(--mx, 50%) var(--my, 50%))",
            filter: `url(#${filterId}) saturate(1.12) contrast(1.04)`,
          }}
        >
          {videoCleanSrc ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            >
              <source src={videoCleanSrc} type="video/mp4" />
            </video>
          ) : (
            cleanReady && (
              <img
                src={cleanSrc}
                alt=""
                loading={eager ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-contain"
              />
            )
          )}
        </div>
      </div>
    </figure>
  );
}
