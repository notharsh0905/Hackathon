import type { Metadata } from "next";
import { Inter_Tight, Doto, IBM_Plex_Mono, Silkscreen } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const doto = Doto({
  variable: "--font-dots",
  subsets: ["latin"],
  weight: ["900"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-pixel-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sustainovate-2027-csjmu.web.app"),
  title: "SUSTAINOVATE Hackathon 2027 — CSJMU Kanpur",
  description:
    "Transform Ideas into Sustainable Ventures. Official hackathon organised by Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur (CSJMU). ₹1,00,000 Prize Pool. Free Registration.",
  openGraph: {
    title: "SUSTAINOVATE Hackathon 2027 — CSJMU Kanpur",
    description:
      "Transform Ideas into Sustainable Ventures. Official hackathon organised by CSJMU Kanpur. ₹1,00,000 Prize Pool. Free Registration.",
    url: "https://sustainovate-2027-csjmu.web.app",
    siteName: "SUSTAINOVATE Hackathon 2027",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${interTight.variable} ${doto.variable} ${ibmPlexMono.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/v2/hero-dark-v3.webp"
          media="(prefers-color-scheme: dark)"
        />
        <link
          rel="preload"
          as="image"
          href="/images/v2/hero-light-v3.webp"
          media="(prefers-color-scheme: light)"
        />
        <link
          rel="preload"
          as="image"
          href="/images/hands-bw.jpg"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/earth-video-poster-mobile.jpg"
          media="(max-width: 767px)"
        />
        <link
          rel="preload"
          as="image"
          href="/images/earth-video-poster.jpg"
          media="(min-width: 768px)"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var mq=window.matchMedia("(prefers-color-scheme: light)");document.documentElement.dataset.theme=mq.matches?"light":"dark";}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-ink text-bright font-plex selection:bg-lime selection:text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-lime focus:bg-ink focus:px-4 focus:py-2 focus:font-plex focus:text-sm focus:text-lime"
        >
          Skip to main content
        </a>
        {/* Global SVG turbulence filter for torn-edge cursor reveal */}
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="pointer-events-none absolute"
        >
          <filter id="roughEdge">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".018"
              numOctaves={2}
              seed={8}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={19}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
