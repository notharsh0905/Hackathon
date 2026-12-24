import { EVENT_INFO } from "@/data/event";
import { DisplacementEarthReveal } from "@/components/ui/DisplacementEarthReveal";

export function BuildItSection() {
  return (
    <section
      aria-label="Build it call to action"
      className="border-t border-dashed border-hairline bg-ink py-12 text-bright sm:py-16"
    >
      <div className="container-page">
        <div className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12">
          <DisplacementEarthReveal
            dirtySrc="/images/earth-3-dirty.webp"
            cleanSrc="/images/earth-3-clean.webp"
            alt="Interactive reveal transforming cupped hands holding dry polluted soil and a wilted plant into healthy clean soil with a green sprout"
            className="mx-auto w-56 sm:w-64 lg:w-72"
            aspectClassName="aspect-[56/51]"
          />

          <div className="max-w-2xl">
            <p className="font-pixel text-xs uppercase tracking-[0.25em] text-lime">
              INNOVATE TODAY · SUSTAIN TOMORROW
            </p>
            <h2 className="mt-3 font-dots text-[2.5rem] leading-[0.9] font-black tracking-[-0.02em] text-bright sm:text-[4rem] lg:text-[5rem]">
              Build it.
            </h2>
            <p className="mt-4 max-w-xl font-plex text-sm leading-relaxed text-bright/90 sm:text-base">
              {EVENT_INFO.tagline}
            </p>
            <div className="mt-6">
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
