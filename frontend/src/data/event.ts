export interface NavItem {
  label: string;
  href: string;
}

export interface TimelineMilestone {
  date: string;
  title: string;
  badge?: string;
  isDeadline?: boolean;
}

export interface FocusArea {
  number: string;
  slug:
    | "clean-energy"
    | "sustainable-agriculture"
    | "waste-management"
    | "water-conservation"
    | "green-technology"
    | "climate-action";
  title: string;
  tag: string;
  description: string;
}

export const EVENT_INFO = {
  name: "SUSTAINOVATE",
  edition: "HACKATHON 2027",
  fullTitle: "SUSTAINOVATE Hackathon 2027",
  institution: "Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur",
  institutionShort: "CSJMU",
  tagline: "Transform Ideas into Sustainable Ventures.",
  prizePool: "₹1,00,000",
  prizeLabel: "₹1,00,000 TOTAL PRIZE POOL",
  registrationFee: "FREE REGISTRATION",
  eligibility:
    "Open to all Undergraduate, Postgraduate and Research Scholars from CSJMU.",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Timeline", href: "#timeline" },
  { label: "Focus Areas", href: "#focus-areas" },
  { label: "Eligibility", href: "#eligibility" },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    date: "10 JAN 2027",
    title: "Launch",
  },
  {
    date: "26 JAN 2027",
    title: "Registration Deadline",
    badge: "DEADLINE",
    isDeadline: true,
  },
  {
    date: "01–07 FEB 2027",
    title: "Round 1 Submission",
  },
  {
    date: "10 FEB 2027",
    title: "Results",
  },
  {
    date: "22 FEB 2027",
    title: "Final Round",
  },
];

export const FOCUS_AREAS: FocusArea[] = [
  {
    number: "01",
    slug: "clean-energy",
    title: "Clean Energy",
    tag: "ENERGY",
    description:
      "Renewable generation, smart microgrids, and energy-efficiency tools for campuses and communities.",
  },
  {
    number: "02",
    slug: "sustainable-agriculture",
    title: "Sustainable Agriculture",
    tag: "AGRI",
    description:
      "Precision farming, soil health monitoring, and low-impact supply chains for resilient food systems.",
  },
  {
    number: "03",
    slug: "waste-management",
    title: "Waste Management",
    tag: "CIRCULAR",
    description:
      "Smart sorting, upcycling workflows, and circular-economy platforms that reduce landfill waste.",
  },
  {
    number: "04",
    slug: "water-conservation",
    title: "Water Conservation",
    tag: "WATER",
    description:
      "Leak detection, rainwater harvesting, and greywater reuse systems for sustainable water stewardship.",
  },
  {
    number: "05",
    slug: "green-technology",
    title: "Green Technology",
    tag: "TECH",
    description:
      "Low-carbon software, eco-friendly hardware, and sustainable digital infrastructure.",
  },
  {
    number: "06",
    slug: "climate-action",
    title: "Climate Action",
    tag: "CLIMATE",
    description:
      "Carbon tracking, urban heat mitigation, and climate-resilience tools for local communities.",
  },
];
