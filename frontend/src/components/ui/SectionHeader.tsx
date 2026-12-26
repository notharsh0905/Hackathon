import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { ScrambleText } from "./ScrambleText";

interface SectionHeaderProps {
  eyebrow: string;
  line1: string;
  line2: string;
  lead?: ReactNode;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  line1,
  line2,
  lead,
  className = "max-w-3xl",
}: SectionHeaderProps) {
  return (
    <Reveal className={className}>
      <p className="font-pixel text-xs uppercase tracking-[0.25em] text-lightgray">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-dots text-[2rem] leading-[0.95] font-black tracking-[-0.01em] sm:text-[2.75rem] lg:text-[3.5rem]">
        <span className="block text-lightgray">{line1}</span>
        <ScrambleText text={line2} className="block text-bright" />
      </h2>
      {lead && (
        <div className="mt-5 max-w-[600px] font-display text-base leading-[1.6] text-lightgray md:text-lg">
          {lead}
        </div>
      )}
    </Reveal>
  );
}
