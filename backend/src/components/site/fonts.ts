import localFont from "next/font/local";

// The same faces the iOS app bundles, subset to Latin and self-hosted so the page never waits on a font CDN.
export const displayFont = localFont({
  src: [
    { path: "./fonts/CormorantGaramond_500Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/CormorantGaramond_500Medium_Italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Iowan Old Style", "Baskerville", "Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const monoFont = localFont({
  src: [{ path: "./fonts/CourierPrime_400Regular.woff2", weight: "400", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
  preload: false,
});
