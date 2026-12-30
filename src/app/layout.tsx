import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import SkipTarget from "@/components/ui/skip-target";
import SignInLoader from "@/components/screens/sign-in-loader";
import AuthHashForwarder from "@/components/ui/auth-hash-forwarder";
import "./globals.css";
import "./animations.css";
import "./config.css";
import "./fonts.css";

//Vercel deploy requirements
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zero.ravexcode.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ravexzero — Project management suite for developers",
    template: "%s | Ravexzero",
  },
  description:
    "Ravexzero is the project management suite built by developers, for developers. Projects, tickets, kanban boards, calendars, database diagrams and AI-powered workflows in one workspace.",
  keywords: [
    "Ravexzero",
    "project management",
    "developer tools",
    "kanban board",
    "issue tracking",
    "database diagram",
    "ERD",
    "AI workflows",
    "agile",
    "open source",
  ],
  applicationName: "Ravexzero",
  authors: [{ name: "Ravexzero", url: siteUrl }],
  creator: "Ravexzero",
  publisher: "Ravexzero",
  category: "Project management",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Ravexzero",
    title: "Ravexzero — Project management suite for developers",
    description:
      "Projects, tickets, kanban boards, calendars, database diagrams and AI-powered workflows in one workspace. Built by developers, for developers.",
    locale: "en_US",
    images: [
      {
        url: "/images/dashboard.webp",
        width: 1200,
        height: 630,
        alt: "Ravexzero dashboard preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ravexzero — Project management suite for developers",
    description:
      "Projects, tickets, kanban boards, calendars, database diagrams and AI-powered workflows in one workspace.",
    images: ["/images/dashboard.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logos/logo.svg",
    shortcut: "/logos/logo.svg",
    apple: "/logos/logo.svg",
  },
  manifest: "/site.webmanifest",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
    lang="en"
    data-scroll-behavior="smooth"
    className={`${GeistSans.variable} ${GeistMono.variable}`}
    style={{ colorScheme: "dark" }}>
      <link rel="shortcut icon" href="/logos/logo.svg" type="image/x-icon" />
      <body className={`${GeistSans.className} bg-background text-text antialiased`}>
        <a href="#content" className="skip-link">Skip to content</a>
        <SkipTarget />
        <AuthHashForwarder />
        <Analytics />
        <SpeedInsights />
        {children}
        <SignInLoader />
      </body>
    </html>
  );
}
