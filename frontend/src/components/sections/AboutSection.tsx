import { EVENT_INFO } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { DisplacementEarthReveal } from "@/components/ui/DisplacementEarthReveal";

const ABOUT_PILLARS = [
  {
    number: "01",
    title: "CSJMU Innovation",
    body: `Hosted by ${EVENT_INFO.institution} (${EVENT_INFO.institutionShort}) to channel student research and engineering into real-world sustainability.`,
  },
  {
    number: "02",
    title: "Sustainable Ventures",
    body: `Guided by the core mission — "${EVENT_INFO.tagline}" — participants build practical solutions built to last beyond the final round.`,
  },
  {
    number: "03",
    title: "Six Focus Areas",
    body: "Projects address Clean Energy, Sustainable Agriculture, Waste Management, Water Conservation, Green Technology, or Climate Action.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 border-t border-dashed border-hairline bg-ink py-14 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <SectionHeader
            eyebrow="About the hackathon"
            line1="Transform ideas,"
            line2="Into sustainable ventures."
            lead={
              <>
                <p className="text-bright">
                  {EVENT_INFO.fullTitle} is an official innovation initiative by{" "}
                  {EVENT_INFO.institution}.
                </p>
                <p className="mt-3">
                  Open to Undergraduate, Postgraduate, and Research Scholars at{" "}
                  {EVENT_INFO.institutionShort}, the hackathon invites builders
                  to tackle environmental and sustainability challenges across
                  six focused domains.
                </p>
              </>
            }
          />

          {/* Seamless Earth Pair 1 */}
          <DisplacementEarthReveal
            dirtySrc="/images/earth-1-dirty.webp"
            cleanSrc="/images/earth-1-clean.webp"
            alt="Interactive reveal transforming a polluted globe held in hands into a healthy sprouted Earth"
            className="mx-auto w-56 sm:w-64"
            aspectClassName="aspect-[1619/2000]"
            eager
          />
        </div>

        <div className="mt-14 grid gap-px border border-dashed border-hairline bg-hairline md:grid-cols-3">
          {ABOUT_PILLARS.map((pillar, idx) => (
            <Reveal
              key={pillar.number}
              delaySeconds={idx * 0.08}
              className="bg-ink p-6 transition-colors hover:bg-surface sm:p-8"
            >
              <span
                aria-hidden="true"
                className="font-dots text-4xl leading-none font-black text-lime"
              >
                {pillar.number}
              </span>
              <h3 className="mt-5 font-display text-xl text-bright">
                {pillar.title}
              </h3>
              <p className="mt-2 font-plex text-sm leading-relaxed text-lightgray">
                {pillar.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
