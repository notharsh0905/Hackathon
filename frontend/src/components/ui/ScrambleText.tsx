"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "01#%&*+=<>/\\_-:.";

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = "" }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();

        let step = 0;
        const totalSteps = 12;
        const intervalMs = 30; // 12 * 30ms = 360ms (< 500ms)
        timer = window.setInterval(() => {
          step++;
          const revealedCount = Math.ceil((step / totalSteps) * text.length);
          setDisplay(
            [...text]
              .map((ch, idx) => {
                if (ch === " " || idx < revealedCount) return ch;
                if (idx === revealedCount) {
                  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
                }
                return ch;
              })
              .join("")
          );
          if (step >= totalSteps) {
            window.clearInterval(timer);
            setDisplay(text);
          }
        }, intervalMs);
      },
      { rootMargin: "0px 0px -15% 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
