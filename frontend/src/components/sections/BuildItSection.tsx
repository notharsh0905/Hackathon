import { EVENT_INFO } from "@/data/event";
import { DisplacementEarthReveal } from "@/components/ui/DisplacementEarthReveal";

export function BuildItSection() {
  return (
    <section
      aria-label="Build it call to action"
      className="border-t border-dashed border-hairline py-12 text-bright sm:py-16"
    >
      <div className="container-page">
        <div className="flex flex-col items-center gap-8 sm:gap-10">
          <div className="grid w-full max-w-4xl grid-cols-3 items-center justify-items-center gap-6 sm:gap-10 lg:gap-16">
            <DisplacementEarthReveal
              dirtySrc="/images/earth-3-dirty.webp"
              cleanSrc="/images/earth-3-clean.webp"
              alt="Interactive reveal transforming cupped hands holding dry polluted soil and a wilted plant into healthy clean soil with a green sprout"
              className="w-full max-w-[11rem] sm:max-w-[13rem] lg:max-w-[15rem]"
              aspectClassName="aspect-square"
            />
            <DisplacementEarthReveal
              dirtySrc="/images/earth-1-dirty.webp"
              cleanSrc="/images/earth-1-clean.webp"
              alt="Interactive reveal transforming polluted Earth into a clean thriving Earth"
              className="w-full max-w-[11rem] sm:max-w-[13rem] lg:max-w-[15rem]"
              aspectClassName="aspect-square"
            />
            <DisplacementEarthReveal
              dirtySrc="/images/earth-2-dirty.webp"
              cleanSrc="/images/earth-2-clean.webp"
              alt="Interactive reveal transforming smokestack-polluted Earth into a clean green Earth"
              className="w-full max-w-[11rem] sm:max-w-[13rem] lg:max-w-[15rem]"
              aspectClassName="aspect-square"
            />
          </div>

          <div className="max-w-2xl text-center">
            <p className="font-pixel text-xs uppercase tracking-[0.25em] text-lime">
              INNOVATE TODAY · SUSTAIN TOMORROW
            </p>
            <h2 className="mt-3 font-dots text-[2.5rem] leading-[0.9] font-black tracking-[-0.02em] text-bright sm:text-[4rem] lg:text-[5rem]">
              Build it.
            </h2>
            <p className="mx-auto mt-4 max-w-xl font-plex text-sm leading-relaxed text-bright/90 sm:text-base">
              {EVENT_INFO.tagline}
            </p>
            <div className="mt-6 flex justify-center">
              <a
                href="#register"
                className="inline-flex min-h-11 items-center bg-bright px-6 font-plex text-sm font-medium text-ink transition-colors hover:bg-lime"
              >
                Register Now →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
