import { EVENT_INFO, NAV_ITEMS } from "@/data/event";

export function Footer() {
  return (
    <footer
      aria-label="SUSTAINOVATE Hackathon 2027 Footer"
      className="border-t border-hairline bg-ink text-lightgray"
    >
      <div className="container-page py-8 sm:py-10 font-display text-sm">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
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
            <p className="text-sm sm:text-base">
              <span className="font-medium text-bright">
                {EVENT_INFO.fullTitle}
              </span>{" "}
              <span>· {EVENT_INFO.institution}</span>
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-lightgray transition-colors hover:text-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#register"
              className="text-sm font-medium text-[color:var(--lime-ink)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              Register
            </a>
          </nav>

          <p className="font-pixel text-[11px] uppercase tracking-[0.2em] text-lime">
            {EVENT_INFO.prizePool} · {EVENT_INFO.registrationFee}
          </p>
        </div>
      </div>
    </footer>
  );
}
