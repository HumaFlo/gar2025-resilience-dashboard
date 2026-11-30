"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="gar-notice">
      <div className="wrap">
        <h1>This view did not load.</h1>
        <p>Something failed while drawing the page. Your data is untouched; try again, or return to the dashboard.</p>
        <div className="gar-actions">
          <button type="button" className="gar-btn" onClick={reset}>Try again</button>
          <a className="gar-link" href="./">Back to the dashboard</a>
        </div>
      </div>
    </div>
  );
}
