import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Silkscreen } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";

import Providers from "./providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TabBar } from "@/components/NavTabs";
import { THEME_INIT_SCRIPT } from "@/hooks/useTheme";
import { CANONICAL_DESCRIPTION } from "@/lib/site-copy";
import "./globals.css";

/** Pixel accent font for the Quest theme: labels, numbers and badges only, never body text. */
const pixel = Silkscreen({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-pixel", display: "swap" });

const SITE_URL = "https://gittrek.vercel.app";
/** Root-level OG image — not under /api/ so social crawlers are not blocked by robots.txt */
const OG_HOME_IMAGE = `${SITE_URL}/opengraph-image`;

export const metadata: Metadata = {
  title: "GitTrek — Find Issues You Can Actually Win",
  description: CANONICAL_DESCRIPTION,
  keywords: ["github", "open source", "good first issue", "contribute to open source", "github issues", "developer tools", "pull request"],
  authors: [{ name: "Mahendra Shah", url: "https://github.com/mahendra-shah" }],
  creator: "Mahendra Shah",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    title: "GitTrek — Find Issues You Can Actually Win",
    description: CANONICAL_DESCRIPTION,
    siteName: "GitTrek",
    images: [
      {
        url: OG_HOME_IMAGE,
        secureUrl: OG_HOME_IMAGE,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "GitTrek — PR competition detection on GitHub issues",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GitTrek — Find Issues You Can Actually Win",
    description: CANONICAL_DESCRIPTION,
    images: [OG_HOME_IMAGE],
    creator: "@mahendra_xp",
    site: "@mahendra_xp",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e0b1f" },
    { media: "(prefers-color-scheme: light)", color: "#efe4c8" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://gittrek.vercel.app/#website",
      name: "GitTrek",
      url: "https://gittrek.vercel.app",
      description: CANONICAL_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": "https://gittrek.vercel.app/#app" },
    },
    {
      "@id": "https://gittrek.vercel.app/#app",
      "@type": "SoftwareApplication",
      name: "GitTrek",
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "Open Source Contribution Tool",
      operatingSystem: "Web",
      url: "https://gittrek.vercel.app",
      description: CANONICAL_DESCRIPTION + " GitTrek detects competing pull requests on GitHub issues in real-time via the GraphQL API. Tracks progress toward the GitHub achievements Pull Shark, Galaxy Brain, Starstruck, YOLO and Public Sponsor.",
      featureList: [
        "Real-time PR competition detection on GitHub issues",
        "GitHub achievement badge progress tracking (Pull Shark, Galaxy Brain, Starstruck, YOLO, Public Sponsor)",
        "Advanced repository quality filters (stars, forks, maintainer activity, contributing guidelines)",
        "1-click Quick Missions that pre-filter issues for badge-hunting (Pull Shark, Galaxy Brain)",
        "Public badge profile pages — look up any GitHub username",
        "GitHub Discussions search for Galaxy Brain badge",
        "Guest mode with no sign-in required for basic search",
      ],
      screenshot: OG_HOME_IMAGE,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      isAccessibleForFree: true,
      license: "https://opensource.org/licenses/MIT",
      sameAs: ["https://github.com/mahendra-shah/GitTrek"],
      creator: {
        "@type": "Person",
        name: "Mahendra Shah",
        url: "https://github.com/mahendra-shah"
      }
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning /* the inline script below sets data-theme before React hydrates */
      className={`${GeistSans.variable} ${GeistMono.variable} ${pixel.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <meta name="google-site-verification" content="UsFU4pMFOO7PxsFZxlG1tiQTrix-YSckr7yhcRwzvEM" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full">
        <a href="#main-content" className="gt-skip-link">Skip to main content</a>
        <Providers>
          <div className="gt-app">
            <Header />
            {children}
            <Footer />
            <TabBar />
          </div>
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
