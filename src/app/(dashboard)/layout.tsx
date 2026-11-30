import { Hanken_Grotesk, IBM_Plex_Mono, Newsreader } from "next/font/google";
import Footer from "@/components/gar/Footer";
import Mast from "@/components/gar/Mast";
import "@/styles/gar.css";

const head = Hanken_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-gar-head", display: "swap" });
const body = Newsreader({ subsets: ["latin"], variable: "--font-gar-body", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-gar-mono", display: "swap" });

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`gar ${head.variable} ${body.variable} ${mono.variable}`}>
      <a className="skip" href="#main">Skip to content</a>
      <Mast />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
