import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { PreferencesProvider } from "@/components/preferences";
import { ZoneSync } from "@/components/zone-sync";
import { getLocale, getZone } from "@/server/request";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own domain,
// so visitors' browsers never contact Google. "latin-ext" has the Slovak letters.
const text = Sofia_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const big = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], variable: "--font-big" });

export const metadata: Metadata = {
  title: "day-after",
  description: "See how much alcohol is left after last night, and when you will be sober.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1c110b" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, zone] = await Promise.all([getLocale(), getZone()]);
  return (
    <html lang={locale} className={`${text.variable} ${big.variable}`}>
      <body>
        <PreferencesProvider locale={locale} zone={zone}>{children}</PreferencesProvider>
        <ZoneSync zone={zone} />
      </body>
    </html>
  );
}
