import Link from "next/link";
import { CITATION, FEEDBACK_URL, REPORT_URL } from "@/lib/gar-content";
import Views from "./Views";

export default function Footer() {
  return (
    <footer className="gar-foot">
      <div className="wrap">
        <div className="gar-foot__grid">
          <div>
            <h2>GAR 2025, Resilience Pays</h2>
            <p style={{ marginTop: "0.6rem", maxWidth: "36rem" }}>
              An intelligence layer on the UNDRR Global Assessment Report 2025 (253 pages, 7 chapters). Every figure names its source chapter; the report itself is authoritative.
            </p>
            <p className="gar-foot__cite">{CITATION}</p>
          </div>
          <nav aria-label="Explore">
            <h3>Explore</h3>
            <ul>
              <li><Link href="/">The Brief</Link></li>
              <li><Link href="/atlas/">World Risk Atlas</Link></li>
              <li><Link href="/timor-leste-stunting/">Timor-Leste stunting brief</Link></li>
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <h3>Source and feedback</h3>
            <ul>
              <li><a href={REPORT_URL} target="_blank" rel="noopener noreferrer">undrr.org/gar<span className="sr"> (opens in a new tab)</span></a></li>
              <li><a href={FEEDBACK_URL}>HumaFlo feedback</a></li>
            </ul>
          </nav>
        </div>
        <div className="gar-foot__legal">
          <p>Figures are reproduced from the GAR 2025 report; the report is the authoritative source.</p>
          <Views />
        </div>
      </div>
    </footer>
  );
}
