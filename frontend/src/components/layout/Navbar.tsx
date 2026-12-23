"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { EVENT_INFO, NAV_ITEMS } from "@/data/event";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "dark";
}

export function Navbar() {
  const [activeHref, setActiveHref] = useState<string>("#top");
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    for (const el of elements) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-ink/85 backdrop-blur">
      <nav
        aria-label="Primary navigation"
        className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4 lg:gap-6"
      >
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2 sm:gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/images/csjmu-logo.png"
            alt="CSJMU Logo"
            width={36}
            height={36}
            className="h-8 w-8 shrink-0 rounded-full bg-white object-cover"
          />
          <span className="truncate font-pixel text-[10px] uppercase tracking-[0.14em] text-bright sm:text-xs sm:tracking-[0.18em]">
            <span className="sm:hidden">{EVENT_INFO.name}</span>
            <span className="hidden sm:inline">{EVENT_INFO.fullTitle}</span>
          </span>
        </a>

        <ul className="hidden items-center gap-3 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={`inline-block border px-2.5 py-1.5 font-plex text-sm transition-colors ${
                    isActive
                      ? "border-lime text-bright"
                      : "border-transparent text-muted hover:border-lime hover:text-bright"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            aria-pressed={theme === "light"}
            title={
              theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-bright transition-colors hover:border-lime hover:text-lime"
          >
            {theme === "dark" ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          <a
            href="#register"
            className="inline-flex min-h-10 items-center whitespace-nowrap border border-lime px-3 py-1.5 font-plex text-xs text-lime transition-colors hover:bg-lime hover:text-ink sm:px-4 sm:py-2 sm:text-sm"
          >
            Register Now
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-bright transition-colors hover:border-lime lg:hidden"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              className="h-4 w-4"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path d="M4 4L16 16M16 4L4 16" />
              ) : (
                <path d="M3 6H17M3 10H17M3 14H17" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-dashed border-hairline bg-ink lg:hidden"
        >
          <ul className="container-page flex flex-col py-3">
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <li
                  key={item.href}
                  className="border-b border-dashed border-hairline last:border-b-0"
                >
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center justify-between font-plex text-sm transition-colors ${
                      isActive ? "text-lime" : "text-bright"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-lightgray">
                      →
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
