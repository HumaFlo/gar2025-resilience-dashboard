import type { Metadata, Viewport } from "next";
import { Inter, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const heading = Newsreader({ subsets: ["latin"], variable: "--font-gar-head", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-gar-body", display: "swap" });
const data = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-gar-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://humaflo.github.io/gar2025-resilience-dashboard/"
  ),
  title: "GAR 2025 — Resilience Pays | Policy Intelligence Dashboard",
  description:
    "Multi-stakeholder dashboard transforming the UNDRR Global Assessment Report 2025 into actionable intelligence for policymakers. Direct losses $202B vs true cost $2.3T per year. Six action areas, three negative spirals, and the BCR case for resilience.",
  keywords: [
    "UNDRR",
    "GAR 2025",
    "Resilience Pays",
    "Disaster Risk Reduction",
    "Sendai Framework",
    "Climate Resilience",
    "Policy Dashboard",
    "Sovereign Risk",
    "Multi-Hazard Early Warning",
  ],
  authors: [{ name: "UNDRR — source report" }],
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#c4cbd2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} ${data.variable}`} suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
