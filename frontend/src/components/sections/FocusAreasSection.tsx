import { FOCUS_AREAS } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FocusIcon } from "@/components/ui/FocusIcon";
import { Reveal } from "@/components/ui/Reveal";

export function FocusAreasSection() {
  return (
    <section
      id="focus-areas"
      className="scroll-mt-20 border-t border-dashed border-hairline bg-ink py-14 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <SectionHeader
          eyebrow="Focus areas"
          line1="Six domains,"
          line2="You can build in."
          lead="Choose one of the six confirmed sustainability focus areas for your venture."
        />

        <div className="mt-14 grid gap-px border border-dashed border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
          {FOCUS_AREAS.map((area, idx) => (
            <Reveal
              key={area.slug}
              delaySeconds={idx * 0.05}
              className="group flex flex-col justify-between bg-ink p-6 transition-colors hover:bg-surface sm:p-8"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="font-dots text-5xl leading-none font-black text-hairline transition-colors group-hover:text-lime"
                  >
                    {area.number}
                  </span>
                  <span className="border border-lime px-2 py-0.5 font-pixel text-xs uppercase tracking-[0.15em] whitespace-nowrap text-lime">
                    {area.tag}
                  </span>
                </div>

                <div className="mt-7 flex items-center gap-3 text-lime">
                  <FocusIcon slug={area.slug} className="h-6 w-6 shrink-0" />
                  <h3 className="font-display text-2xl text-bright">
                    {area.title}
                  </h3>
                </div>
              </div>

              <div className="mt-6 border-t border-dashed border-hairline pt-4 font-pixel text-[10px] uppercase tracking-[0.2em] text-lightgray">
                TRACK {area.number}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
