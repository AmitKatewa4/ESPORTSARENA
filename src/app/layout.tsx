import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PwaRegister } from "@/components/pwa-register";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: {
    default: "Esports Arena — Tournaments, Auctions & Live Scoring",
    template: "%s · Esports Arena",
  },
  description:
    "Run multi-game esports tournaments — FC 26, BGMI, Valorant, Free Fire and more. Brackets, live scoring, IPL-style auctions, player rankings.",
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg", apple: "/icons/icon-192.png" },
  openGraph: {
    type: "website",
    title: "Esports Arena",
    description: "Tournaments, auctions, live scoring for esports.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans antialiased">
        <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
