import type { Metadata } from "next";
import { Space_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { PROFILE } from "@/data/profile";
import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dheeraj-the-developer.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DHEERAJ — The World That Forgot Itself",
    template: "%s | DHEERAJ",
  },
  description: PROFILE.tagline,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "DHEERAJ — The World That Forgot Itself",
    description: PROFILE.tagline,
    url: SITE_URL,
    siteName: "DHEERAJ",
  },
  twitter: {
    card: "summary_large_image",
    title: "DHEERAJ — The World That Forgot Itself",
    description: PROFILE.tagline,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: PROFILE.name,
      url: SITE_URL,
      jobTitle: PROFILE.liveTitle,
      email: `mailto:${PROFILE.contact.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bengaluru",
        addressRegion: "Karnataka",
        addressCountry: "IN",
      },
      sameAs: PROFILE.contact.socials.map((s) => s.url),
      knowsAbout: [
        "Web Development",
        "Shopify Development",
        "UI/UX Design",
        "Responsive Web Design",
        "WordPress",
        "Elementor",
        "HTML5",
        "CSS3",
        "JavaScript",
      ],
    },
    {
      "@type": "WebSite",
      name: "DHEERAJ — The World That Forgot Itself",
      url: SITE_URL,
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
