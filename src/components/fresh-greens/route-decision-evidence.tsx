// The queue and actions reflect the prototype’s moderator view. A route’s
// Community flag is a different signal from a complaint about a report.
export function ModerationPath() {
  return (
    <div
      className="fg-moderation"
      data-evidence-proof="fresh-greens-report-moderation"
      data-evidence-role="supporting"
      data-evidence-kind="sequence"
      data-evidence-chapter="fg-trust"
    >
      <ol className="fg-illustrated-flow" role="list" aria-label="How a report moves through moderation">
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path fill="#98bda2" d="M7 33 15 15h34l8 18v15H7Z" />
            <path fill="#ffcf62" d="M17 36V6h23l7 7v23Z" />
            <path fill="#fff9df" d="M40 6v8h7" />
            <path d="M23 19h17m-17 6h12" />
            <path fill="#fffdf2" d="M7 33h15l4 6h12l4-6h15v13a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h3 className="fg-flow-stage-label">Needs review</h3>
          <p className="fg-flow-stage-text">
            When Fresh Greens hides a disputed report, it goes into the review queue.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path fill="#fffdf2" d="m5 13 15-5 16 5 14-5v34l-14 5-16-5-15 5Z" />
            <path fill="#98bda2" d="m20 8 16 5v34l-16-5Z" />
            <path d="M10 31c5-9 11-10 18-6m-13 9 2 1" strokeDasharray="2 5" />
            <path fill="#ffcf62" d="m48 35 11 11a3 3 0 0 1-4 4L44 39Z" />
            <circle cx="38" cy="26" r="14.5" fill="#fffdf2" />
            <path fill="#ffcf62" d="M44 24c0 4-6 10-6 10s-6-6-6-10a6 6 0 1 1 12 0Z" />
            <circle cx="38" cy="24" r="1.75" stroke="none" fill="currentColor" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h3 className="fg-flow-stage-label">Compare reports</h3>
          <p className="fg-flow-stage-text">
            A moderator can check other reports within 500 meters or from the same device.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path fill="#fffdf2" d="M12 6h24l9 9v33H12Z" />
            <path fill="#98bda2" d="M36 6v10h9" />
            <path d="M19 19h10m-10 6h16m-16 6h8" />
            <circle cx="44" cy="37" r="14" fill="#ffcf62" />
            <path d="M38 36a7 7 0 1 1 2 6m-2-11v5h5" />
          </svg>
          <h3 className="fg-flow-stage-label">Restore or remove</h3>
          <p className="fg-flow-stage-text">
            The moderator decides whether other drivers can see the report again.
          </p>
        </li>
      </ol>
      <p className="fg-flow-note">Fresh Greens saves each report on the phone first. With Supabase configured, moderators can review synced reports.</p>
    </div>
  );
}

function RouteMap({ flagged }: { flagged: boolean }) {
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true">
      <path fill="#fffdf2" d="m5 15 18-6 18 6 18-6v33l-18 6-18-6-18 6Z" />
      <path fill="#98bda2" d="m23 9 18 6v33l-18-6Z" />
      <path d="M14 35c4-14 13 5 21-5 4-5-4-12 12-12" strokeDasharray="2 4" />
      <circle cx="14" cy="35" r="4" fill="#ffcf62" />
      <circle cx="49" cy="18" r="3" fill="#fffdf2" />
      {flagged && (
        <>
          <path d="M35 30V6" />
          <path fill="#ffcf62" d="M35 6c8-6 14 5 23-1v14c-9 6-15-5-23 1Z" />
        </>
      )}
    </svg>
  );
}

function RoutePreview({ after }: { after: boolean }) {
  return (
    <li className="fg-flow-stage fg-report-route-card">
      <RouteMap flagged={after} />
      {!after && <span className="fg-flow-arrow" aria-hidden="true" />}
      <h3 className="fg-flow-stage-label">{after ? "After the report" : "Before the report"}</h3>
      <div className="fg-flow-stage-text">
        <p>10 hr 42 min · 716 mi</p>
        <div className="fg-report-conditions">
          <span>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="3.5" cy="8" r="1.5" />
              <circle cx="7.5" cy="4.5" r="1.5" />
              <circle cx="12.5" cy="4.5" r="1.5" />
              <circle cx="16.5" cy="8" r="1.5" />
              <path d="M10 8.5c-2 0-2.5 2-4.5 4S5 18 8 17l2-.5 2 .5c3 1 4.5-2.5 2.5-4.5S12 8.5 10 8.5Z" />
            </svg>
            Wildlife
          </span>
          {after && (
            <span className="fg-report-flag">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3.5 17.5v-14c5-4 8 3.5 13-.5v9c-5 4-8-3.5-13 .5" />
              </svg>
              Community flag
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export function ReportRouteInfluenceEvidence() {
  return (
    <figure
      className="fg-report-route-evidence"
      data-evidence-proof="fresh-greens-report-route-influence"
      data-evidence-role="dominant"
      data-evidence-kind="sequence"
      data-evidence-chapter="fg-trust"
    >
      <ol className="fg-illustrated-flow" role="list" aria-label="How a report changes the same route in Routes">
        <RoutePreview after={false} />
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <rect x="10" y="4" width="28" height="48" rx="5" fill="#98bda2" />
            <path fill="#fffdf2" d="M10 11h28v32H10Z" />
            <path d="M21 47.5h6" />
            <path fill="#ffcf62" d="M27 8h25a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H39l-9 7v-7h-3a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z" />
            <path d="M30 16h19m-19 6h12" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h3 className="fg-flow-stage-label">“Felt unsafe”</h3>
          <p className="fg-flow-stage-text">A driver submits a report along this route.</p>
        </li>
        <RoutePreview after />
      </ol>
      <figcaption>Illustrated example of the Routes screen during a drive.</figcaption>
    </figure>
  );
}
