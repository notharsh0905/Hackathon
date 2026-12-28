import { EVENT_INFO } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const ELIGIBLE_GROUPS = [
  "Undergraduate students from CSJMU",
  "Postgraduate students from CSJMU",
  "Research Scholars from CSJMU",
];

export function EligibilitySection() {
  return (
    <section
      id="eligibility"
      className="scroll-mt-20 border-t border-dashed border-hairline bg-ink py-14 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
          <SectionHeader
            eyebrow="Eligibility"
            line1="Who can enter,"
            line2="At CSJMU."
            lead={EVENT_INFO.eligibility}
          />

          <Reveal delaySeconds={0.1}>
            <div className="brackets border border-dashed border-hairline bg-ink p-6 sm:p-8">
              <p className="font-pixel text-xs uppercase tracking-[0.25em] text-lightgray">
                WHO CAN ENTER
              </p>
              <ul className="mt-4 space-y-3 font-plex text-sm text-bright sm:text-base">
                {ELIGIBLE_GROUPS.map((group) => (
                  <li
                    key={group}
                    className="flex gap-3 border-b border-dashed border-hairline pb-3 last:border-b-0 last:pb-0"
                  >
                    <span aria-hidden="true" className="text-lime">
                      →
                    </span>
                    <span>{group}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
