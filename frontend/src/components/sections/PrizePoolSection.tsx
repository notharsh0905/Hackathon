import { EVENT_INFO } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { DisplacementEarthReveal } from "@/components/ui/DisplacementEarthReveal";

export function PrizePoolSection() {
  return (
    <section
      id="prizes"
      className="band-light scroll-mt-20 border-t border-dashed border-transparent py-14 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <SectionHeader
            eyebrow="Prizes"
            line1="₹1,00,000,"
            line2="Total prize pool."
            lead={
              <p>
                {EVENT_INFO.fullTitle} offers a total prize pool of{" "}
                <span className="font-medium text-bright">
                  {EVENT_INFO.prizePool}
                </span>{" "}
                with {EVENT_INFO.registrationFee.toLowerCase()} for all eligible
                CSJMU participants.
              </p>
            }
          />

          {/* Earth Pair 2 replacing KaneCLI's Discobolus figure */}
          <DisplacementEarthReveal
            dirtySrc="/images/earth-2-dirty.webp"
            cleanSrc="/images/earth-2-clean.webp"
            alt="Interactive reveal transforming a smoking polluted Earth into a clean blue planet"
            className="mx-auto w-56 sm:w-64"
            aspectClassName="aspect-square"
          />
        </div>

        <div className="mt-10 brackets border border-dashed border-hairline bg-surface p-5 sm:mt-14 sm:p-8 lg:p-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-pixel text-xs uppercase tracking-[0.25em] text-lightgray">
                TOTAL PRIZE POOL
              </p>
              <p className="mt-3 font-dots text-[clamp(2.25rem,10vw,5.25rem)] leading-none font-black tracking-[-0.02em] text-bright tabular-nums sm:mt-4">
                {EVENT_INFO.prizePool}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-pixel text-xs uppercase tracking-[0.2em] text-lightgray">
              <span className="bg-lime px-3 py-1.5 text-[#0a0a0a]">
                {EVENT_INFO.registrationFee}
              </span>
              <span>{EVENT_INFO.institutionShort} KANPUR</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
