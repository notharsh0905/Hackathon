import type { FocusArea } from "@/data/event";

interface FocusIconProps {
  slug: FocusArea["slug"];
  className?: string;
}

export function FocusIcon({ slug, className = "h-6 w-6" }: FocusIconProps) {
  switch (slug) {
    case "clean-energy":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <path d="M13 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13 2Z" />
        </svg>
      );
    case "sustainable-agriculture":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <path d="M12 21V10" />
          <path d="M12 13C12 8.5 15.5 5 20 5C20 9.5 16.5 13 12 13Z" />
          <path d="M12 16C12 11.5 8.5 8 4 8C4 12.5 7.5 16 12 16Z" />
          <path d="M6 21H18" />
        </svg>
      );
    case "waste-management":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <path d="M7 19H4.5L3 16.5L5.5 12" />
          <path d="M10.5 4.5L12 2L14.5 6.5" />
          <path d="M18.5 12L21 16.5L19.5 19H14" />
          <path d="M8.5 7.5L5.5 12L8.5 13" />
          <path d="M15.5 7.5L18.5 12L15.5 13" />
          <path d="M11 19H14L12.5 16.5" />
        </svg>
      );
    case "water-conservation":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <path d="M12 2.5C12 2.5 5.5 10 5.5 14.5C5.5 18.09 8.41 21 12 21C15.59 21 18.5 18.09 18.5 14.5C18.5 10 12 2.5 12 2.5Z" />
          <path d="M9.5 15.5C9.5 16.88 10.62 18 12 18" />
        </svg>
      );
    case "green-technology":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <rect x="6" y="6" width="12" height="12" />
          <path d="M9 2V6M15 2V6M9 18V22M15 18V22M2 9H6M2 15H6M18 9H22M18 15H22" />
          <path d="M10 14C10 11.5 12 9.5 14.5 9.5C14.5 12 12.5 14 10 14Z" />
        </svg>
      );
    case "climate-action":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 9.5H20.5M3.5 14.5H20.5" />
          <path d="M12 3C14.5 6 14.5 18 12 21C9.5 18 9.5 6 12 3Z" />
        </svg>
      );
  }
}
