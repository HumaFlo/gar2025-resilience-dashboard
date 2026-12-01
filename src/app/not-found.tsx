import Link from "next/link";
import DashboardLayout from "./(dashboard)/layout";

export default function NotFound() {
  return (
    <DashboardLayout>
      <div className="gar-notice">
        <div className="wrap">
          <h1>That page is not in the report.</h1>
          <p>The address may be mistyped or moved. The dashboard and the World Risk Atlas are the two places to start.</p>
          <div className="gar-actions">
            <Link className="gar-btn" href="/">Open the dashboard</Link>
            <Link className="gar-link" href="/atlas/">Open the World Risk Atlas</Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
