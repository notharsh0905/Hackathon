import { TIMELINE_MILESTONES } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

export function TimelineSection() {
  return (
    <section
      id="timeline"
      className="scroll-mt-20 border-t border-dashed border-hairline bg-ink py-20 sm:py-28"
    >
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <SectionHeader
            eyebrow="The schedule"
            line1="Five milestones,"
            line2="Launch to finals."
            lead={
              <p>
                Confirmed dates for SUSTAINOVATE Hackathon 2027.
                <br />
                The registration deadline is marked{" "}
                <span className="text-lime">Due</span>.
              </p>
            }
          />

          <Reveal delaySeconds={0.1}>
            <ol className="border border-dashed border-hairline bg-surface">
              {TIMELINE_MILESTONES.map((milestone) => (
                <li
                  key={milestone.date}
                  className={`grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 border-b border-dashed border-hairline px-4 py-4 last:border-b-0 transition-colors sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-5 ${
                    milestone.isDeadline
                      ? "bg-lime-deep/60"
                      : "hover:bg-surface-2/60"
                  }`}
                >
                  <span
                    className={`col-span-2 font-plex text-xs tabular-nums sm:col-span-1 sm:text-sm ${
                      milestone.isDeadline ? "text-lime" : "text-lightgray"
                    }`}
                  >
                    {milestone.date}
                  </span>

                  <span className="font-display text-base text-bright sm:text-lg">
                    {milestone.title}
                  </span>

                  <span className="flex items-center gap-2">
                    {milestone.badge && (
                      <span className="border border-lime px-2 py-0.5 font-pixel text-[10px] uppercase tracking-[0.2em] text-lime">
                        DUE
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
