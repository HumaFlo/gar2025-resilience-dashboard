import Footer from "@/components/gar/Footer";
import Mast from "@/components/gar/Mast";
import "@/styles/gar.css";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="gar">
      <a className="skip" href="#main">Skip to content</a>
      <Mast />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
