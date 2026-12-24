import { EVENT_INFO } from "@/data/event";

export function Footer() {
  return (
    <footer
      aria-label="SUSTAINOVATE Hackathon 2027 Footer"
      className="border-t border-hairline bg-ink text-lightgray"
    >
      <div className="container-page py-6 sm:py-8 font-plex text-sm">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/csjmu-logo.webp"
              alt="Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur Official Logo"
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="h-9 w-9 shrink-0 rounded-full border border-hairline bg-white object-cover"
            />
            <p className="text-xs sm:text-sm">
              <span className="font-medium text-bright">
                {EVENT_INFO.fullTitle}
              </span>{" "}
              <span>· {EVENT_INFO.institution}</span>
            </p>
          </div>

          <p className="font-pixel text-[11px] uppercase tracking-[0.2em] text-lime">
            {EVENT_INFO.prizePool} · {EVENT_INFO.registrationFee}
          </p>
        </div>
      </div>
    </footer>
  );
}
