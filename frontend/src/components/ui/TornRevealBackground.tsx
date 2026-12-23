"use client";

import { useEffect, useRef, useState } from "react";

interface TornRevealBackgroundProps {
  imageSrc: string;
  containerRef: React.RefObject<HTMLElement | null>;
  showCursorReticle?: boolean;
  shadeClassName?: string;
}

export function TornRevealBackground({
  imageSrc,
  containerRef,
  showCursorReticle = true,
  shadeClassName = "bg-[linear-gradient(90deg,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.58)_45%,rgba(0,0,0,0.42)_100%),linear-gradient(0deg,rgba(0,0,0,0.65),transparent_45%)]",
}: TornRevealBackgroundProps) {
  const revealRef = useRef<HTMLImageElement>(null);
  const [cursorPos, setCursorPos] = useState<{
    x: number;
    y: number;
    visible: boolean;
  }>({ x: 0, y: 0, visible: false });

  useEffect(() => {
    const container = containerRef.current;
    const reveal = revealRef.current;
    if (!container || !reveal) return;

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
    let target = 0;
    let raf = 0;
    let inside = false;

    const setPointer = (clientX: number, clientY: number) => {
      const b = container.getBoundingClientRect();
      const px = clientX - b.left;
      const py = clientY - b.top;
      x = (px / b.width) * 100;
      y = (py / b.height) * 100;
      inside = true;
      target = Math.max(105, Math.min(190, b.width * 0.145));
      if (showCursorReticle) {
        setCursorPos({ x: Math.round(px), y: Math.round(py), visible: true });
      }
    };

    const render = () => {
      r += (target - r) * 0.18;
      reveal.style.setProperty("--mx", `${x}%`);
      reveal.style.setProperty("--my", `${y}%`);
      reveal.style.setProperty("--r", `${r}px`);
      if (Math.abs(target - r) > 0.4 || inside) {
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
      target = 0;
      if (showCursorReticle) {
        setCursorPos((prev) => ({ ...prev, visible: false }));
      }
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onDown = (e: PointerEvent) => {
      setPointer(e.clientX, e.clientY);
      target = Math.min(container.clientWidth * 0.34, 340);
      if (!raf) raf = requestAnimationFrame(render);
      window.setTimeout(() => {
        target = Math.max(105, Math.min(190, container.clientWidth * 0.145));
        if (!raf) raf = requestAnimationFrame(render);
      }, 850);
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointerdown", onDown);

    const pulseTimer = window.setTimeout(() => {
      const b = container.getBoundingClientRect();
      x = 50;
      y = 50;
      target = Math.min(210, b.width * 0.18);
      if (!raf) raf = requestAnimationFrame(render);
      window.setTimeout(() => {
        target = 0;
        if (!raf) raf = requestAnimationFrame(render);
      }, 1250);
    }, 450);

    return () => {
      window.clearTimeout(pulseTimer);
      if (raf) cancelAnimationFrame(raf);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
    };
  }, [containerRef, showCursorReticle]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src={imageSrc}
          alt=""
          className="torn-base absolute inset-0 h-full w-full object-cover object-[center_48%]"
        />
        <img
          ref={revealRef}
          src={imageSrc}
          alt=""
          className="torn-reveal absolute inset-0 h-full w-full object-cover object-[center_48%]"
        />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] ${shadeClassName}`}
      />

      <div
        aria-hidden="true"
        className="torn-grain animate-grain pointer-events-none absolute -inset-1/2 z-[3] opacity-12"
      />

      {showCursorReticle && cursorPos.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-30 hidden lg:block"
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
          }}
        >
          {/* KaneCLI-style lime coordinate cursor box */}
          <div className="relative -translate-x-1/2 -translate-y-1/2">
            <div className="h-24 w-24 border border-lime/90 bg-lime/10">
              <span className="absolute -top-1.5 left-1/2 h-3 w-px -translate-x-1/2 bg-lime" />
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-px -translate-x-1/2 bg-lime" />
              <span className="absolute top-1/2 -left-1.5 h-px w-3 -translate-y-1/2 bg-lime" />
              <span className="absolute top-1/2 -right-1.5 h-px w-3 -translate-y-1/2 bg-lime" />
            </div>
            <span className="mt-1.5 block font-plex text-[10px] tabular-nums tracking-wider text-lime">
              x:{String(cursorPos.x).padStart(4, "0")} y:
              {String(cursorPos.y).padStart(4, "0")}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
