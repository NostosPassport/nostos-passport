import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Source_Serif_4 } from "next/font/google";

import { displayFont, monoFont } from "@/components/site/fonts";

// Stamps use Source Serif 4 SemiBold (OFL), self-hosted by Next at build time: the same face Expo bundles (@expo-google-fonts/source-serif-4).
// Not preloaded: stamps sit below the fold on most pages, and preloading all four subsets delayed the first paint on phones.
const stampSerif = Source_Serif_4({ subsets: ["latin", "latin-ext", "cyrillic", "greek"], weight: "600", display: "swap", variable: "--font-stamp-serif", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_WEB_URL?.trim() || "https://nostospassport.com"),
  title: "Nostos | Your life, in places",
  description: "A private iPhone passport for the restaurants, bars and hotels you actually go to. Every visit becomes a stamp. Join the waitlist for the beta.",
  applicationName: "Nostos",
  openGraph: {
    title: "Nostos | Your life, in places",
    description: "A private iPhone passport for the places you actually go. Join the waitlist for the beta.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3EFE5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${stampSerif.variable} ${displayFont.variable} ${monoFont.variable}`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}