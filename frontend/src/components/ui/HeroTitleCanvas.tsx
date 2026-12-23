"use client";

import { useEffect, useRef } from "react";

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isLime: boolean;
  isTail: boolean;
}

export function HeroTitleCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let particles: Particle[] = [];
    let solidCanvas: HTMLCanvasElement | null = null;
    let raf = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let dpr = 1;
    let width = 0;
    let height = 0;
    let fontSize = 56;
    let textColor =
      document.documentElement.dataset.theme === "light"
        ? "#0a0a0a"
        : "#f2f2f2";
    let limeColor =
      document.documentElement.dataset.theme === "light"
        ? "#3d6300"
        : "#daff52";

    const buildParticles = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(108, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = Math.max(28, Math.min(72, Math.round(width * 0.092)));

      const dissolveStart = 0.61;

      // Crisp solid bold text canvas (excluding the 2027 particle tail)
      const solid = document.createElement("canvas");
      solid.width = width * dpr;
      solid.height = height * dpr;
      const sctx = solid.getContext("2d");
      if (sctx) {
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctx.fillStyle = textColor;
        sctx.textAlign = "center";
        sctx.textBaseline = "middle";
        sctx.font = `700 ${fontSize}px "Inter Tight", system-ui, sans-serif`;
        sctx.fillText("SUSTAINOVATE", width * 0.5, height * 0.34);

        sctx.save();
        sctx.beginPath();
        sctx.rect(0, height * 0.5, width * dissolveStart, height * 0.5);
        sctx.clip();
        sctx.fillText("Hackathon 2027", width * 0.5, height * 0.72);
        sctx.restore();
      }
      solidCanvas = solid;

      // Sample particles for hover ripple + clearly legible "2027" dissolve tail
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.fillStyle = textColor;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `700 ${fontSize}px "Inter Tight", system-ui, sans-serif`;
      octx.fillText("SUSTAINOVATE", width * 0.5, height * 0.34);
      octx.fillText("Hackathon 2027", width * 0.5, height * 0.72);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = width < 480 ? 2 : 3;
      const nextParticles: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4;
          if (imgData[idx + 3] < 110) continue;

          const isSecondLine = y > height * 0.52;
          const normX = x / width;
          const isTail = isSecondLine && normX > dissolveStart;

          let dissolveOffsetX = 0;
          let dissolveOffsetY = 0;
          let alpha = 1;

          if (isTail) {
            const t = Math.min(1, (normX - dissolveStart) / 0.28);
            // Keep most pixels of "2027" intact with tight scatter so it reads unmistakably as 2027
            if (Math.random() > 1 - t * 0.28) continue;
            dissolveOffsetX = t * (Math.random() * 6 + 1);
            dissolveOffsetY = (Math.random() - 0.5) * t * 4;
            alpha = Math.max(0.62, 1 - t * 0.32);
          }

          nextParticles.push({
            ox: x + dissolveOffsetX,
            oy: y + dissolveOffsetY,
            x: x + dissolveOffsetX,
            y: y + dissolveOffsetY,
            vx: 0,
            vy: 0,
            size: step === 2 ? 1.8 : 2.4,
            alpha,
            isLime: isTail && normX > 0.66 && Math.random() < 0.22,
            isTail,
          });
        }
      }

      particles = nextParticles;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const hoverRadius = width < 480 ? 52 : 78;

      // Draw crisp solid bold text, punching out only the cursor ripple circle
      if (solidCanvas) {
        ctx.save();
        if (!reduced && pointerX > -500 && pointerY > -500) {
          ctx.beginPath();
          ctx.rect(0, 0, width, height);
          ctx.arc(pointerX, pointerY, hoverRadius * 0.82, 0, Math.PI * 2, true);
          ctx.clip("evenodd");
        }
        ctx.drawImage(solidCanvas, 0, 0, width, height);
        ctx.restore();
      }

      // Draw legible "2027" dissolve tail + rippling particles near cursor
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reduced) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const distSq = dx * dx + dy * dy;

          if (distSq < hoverRadius * hoverRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = ((hoverRadius - dist) / hoverRadius) * 3.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.vx += (p.ox - p.x) * 0.14;
          p.vy += (p.oy - p.y) * 0.14;
          p.vx *= 0.78;
          p.vy *= 0.78;
          p.x += p.vx;
          p.y += p.vy;
        }

        const displaced =
          Math.abs(p.x - p.ox) > 0.6 || Math.abs(p.y - p.oy) > 0.6;
        const nearCursor =
          (p.ox - pointerX) ** 2 + (p.oy - pointerY) ** 2 <
          hoverRadius * hoverRadius;

        if (p.isTail || displaced || nearCursor) {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.isLime || displaced ? limeColor : textColor;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      ctx.globalAlpha = 1;
      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    document.fonts.ready.then(() => {
      buildParticles();
      draw();
    });

    const onResize = () => {
      buildParticles();
      if (reduced) draw();
    };

    const themeObserver = new MutationObserver(() => {
      const isLight = document.documentElement.dataset.theme === "light";
      const next = isLight ? "#0a0a0a" : "#f2f2f2";
      const nextLime = isLight ? "#3d6300" : "#daff52";
      if (next !== textColor || nextLime !== limeColor) {
        textColor = next;
        limeColor = nextLime;
        buildParticles();
        if (reduced) draw();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("resize", onResize);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto h-[108px] w-full max-w-[48rem] sm:h-[148px] lg:h-[172px]"
    >
      <h1 className="sr-only">SUSTAINOVATE Hackathon 2027</h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-full w-full cursor-crosshair"
      />
    </div>
  );
}
