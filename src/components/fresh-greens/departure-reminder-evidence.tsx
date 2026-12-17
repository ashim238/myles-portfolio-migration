export function DepartureReminderEvidence() {
  return (
    <figure
      className="fg-reminder-evidence"
      aria-labelledby="fg-reminder-title"
      data-evidence-proof="fg-departure-reminder"
      data-evidence-role="supporting"
      data-evidence-kind="sequence"
      data-evidence-chapter="fg-design"
    >
      <div className="fg-reminder-copy">
        <h3 id="fg-reminder-title">A morning reminder</h3>
        <p>Daylight came up in all six interviews. I built a reminder around sunrise.</p>
      </div>
      <ol className="fg-illustrated-flow" role="list" aria-label="Example departure reminder">
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path d="M32 5v5M20 8l2.5 4.5M11 17l4.5 2.5M44 8l-2.5 4.5M53 17l-4.5 2.5" />
            <circle cx="32" cy="29" r="13" fill="#ffcf62" />
            <path fill="#98bda2" d="M5 28q12-5 27 4 14-9 27-4v20H5Z" />
            <path fill="#fffdf2" d="M28 32c19 6-17 4-16 16h31c-19-9 14-9-8-16Z" />
            <path d="M5 48h54" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h4 className="fg-flow-stage-label">Sunrise at 6:30 AM</h4>
          <p className="fg-flow-stage-text">
            In this example, Fresh Greens suggests leaving 15 minutes after sunrise.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <rect x="7" y="9" width="40" height="37" rx="4" fill="#fffdf2" />
            <path fill="#98bda2" d="M7 20v-7a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v7Z" />
            <path d="M17 5v8M37 5v8M14 28h3m6 0h3m-12 8h3m6 0h3" />
            <circle cx="44" cy="36" r="15" fill="#ffcf62" />
            <path d="M34 36h10l-3 7" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h4 className="fg-flow-stage-label">Schedule for 6:45 AM</h4>
          <p className="fg-flow-stage-text">
            I asked for permission when you tapped Schedule so you’d know what the alert was for.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <rect x="10" y="5" width="30" height="46" rx="5" fill="#98bda2" />
            <path fill="#fffdf2" d="M10 13h30v29H10Z" />
            <path d="M22 9h6m-6 37.5h6M28 19l-3-3m29 3 3-3" />
            <circle cx="41" cy="39" r="5" fill="#fffdf2" />
            <path fill="#ffcf62" d="M38 20a3 3 0 0 1 6 0v1q7 2 7 10l4 6v2H27v-2l4-6q0-8 7-10Z" />
          </svg>
          <h4 className="fg-flow-stage-label">Time to head out</h4>
          <p className="fg-flow-stage-text">
            If you allow notifications, you get this reminder at 6:45 AM.
          </p>
        </li>
      </ol>
    </figure>
  );
}
