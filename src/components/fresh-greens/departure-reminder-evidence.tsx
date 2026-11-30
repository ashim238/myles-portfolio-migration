import { Myles97Icon } from "@/components/myles-97/icons";

export function DepartureReminderEvidence() {
  return (
    <figure
      className="fg-reminder-evidence"
      aria-labelledby="fg-reminder-title"
      data-evidence-proof="fg-departure-reminder"
      data-evidence-role="supporting"
      data-evidence-kind="interaction"
      data-evidence-chapter="fg-design"
    >
      <div className="fg-reminder-copy">
        <h3 id="fg-reminder-title">A reminder to leave before dark</h3>
        <p>
          Concerns about daylight came up in all six interviews. I built a reminder drivers could set for when they wanted to leave.
        </p>
      </div>

      <div className="fg-reminder-layout">
        <div
          className="fg-reminder-state-scroll"
          role="group"
          aria-label="Schedule, permission, and departure notification states"
          tabIndex={0}
        >
          <ol className="fg-reminder-state-strip" role="list">
            <li className="fg-reminder-state fg-reminder-state--schedule">
              <span className="fg-reminder-state-label">1. Set a departure time</span>
              <strong>Leave before the light fades</strong>
              <span className="fg-reminder-schedule-action">Schedule</span>
            </li>

            <li className="fg-reminder-state fg-reminder-state--permission">
              <span className="fg-reminder-state-label">2. Choose whether to allow alerts</span>
              <strong>Allow notifications?</strong>
              <span className="fg-reminder-permission-actions">
                <span>Not now</span>
                <span>Allow</span>
              </span>
            </li>

            <li className="fg-reminder-state fg-reminder-state--notification">
              <span className="fg-reminder-state-label">3. Get the reminder</span>
              <div
                className="fg-reminder-notification"
                role="group"
                aria-label="Reconstruction of the implemented Fresh Greens departure notification"
              >
                <div className="fg-reminder-notification-head">
                  <Myles97Icon name="fresh-greens" variant="color" size={24} />
                  <span>Fresh Greens</span>
                  <span>now</span>
                </div>
                <strong>Time to head out</strong>
                <p>Leaving now gives you more daylight.</p>
              </div>
            </li>
          </ol>
        </div>
      </div>

      <figcaption>
        I waited until someone tapped Schedule to ask for permission, so they’d know what the alert was for.
        These screens recreate the prototype. I didn’t measure whether the reminder changed when people left or how safely they traveled.
      </figcaption>
    </figure>
  );
}
