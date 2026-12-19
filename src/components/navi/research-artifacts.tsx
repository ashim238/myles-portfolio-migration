import {
  NAVI_ARCHETYPES,
  NAVI_BOOKING_STEPS,
  NAVI_JOURNEY_STAGES,
  type NaviJourneyStage,
} from "@/lib/navi/research-artifacts";
import { ProjectEvidenceDisclosure } from "@/components/project-evidence-disclosure";

function JourneyIllustration({ stage }: { stage: NaviJourneyStage["id"] | "group" }) {
  return (
    <svg aria-hidden="true" width="60" height="52" viewBox="0 0 60 52"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {stage === "awareness" && (
        <>
          <path fill="#fff9e9" d="m4 18 16-5 18 6 16-5v28l-16 5-18-6-16 5z" />
          <path fill="#cfdfb9" d="m4 18 16-5v28L4 46zm34 1 16-5v28l-16 5z" />
          <path strokeDasharray="2 4" d="M10 35c8-17 12 6 23-4l8-5" />
          <path fill="#ffae69" d="M42 27S32 17 32 12a10 10 0 0 1 20 0c0 5-10 15-10 15Z" />
          <circle cx="42" cy="12" r="3.5" fill="#fff9e9" />
        </>
      )}
      {stage === "consideration" && (
        <>
          <rect x="6" y="9" width="42" height="35" rx="4" fill="#fff9e9" />
          <path fill="#cfdfb9" d="M6 19v-6q0-4 4-4h34q4 0 4 4v6z" />
          <path d="M16 5v8M38 5v8M14 26h4m6 0h4m6 0h4m-24 9h4m6 0h4" />
          <circle fill="#ffcc83" cx="45" cy="37" r="11" />
          <path d="M45 30v7l5 2" />
        </>
      )}
      {stage === "group" && (
        <>
          <path fill="#cfdfb9" d="M3 40v-6a12 12 0 0 1 24 0v6zm30 0v-6a12 12 0 0 1 24 0v6z" />
          <circle fill="#fff9e9" cx="15" cy="15" r="7" />
          <circle fill="#fff9e9" cx="45" cy="15" r="7" />
          <path fill="#ffae69" d="M15 47v-5a15 15 0 0 1 30 0v5z" />
          <circle fill="#fff9e9" cx="30" cy="18" r="9" />
        </>
      )}
      {stage === "decision" && (
        <>
          <path fill="#cfdfb9" d="M14 5h27q6 0 6 6v4H26" />
          <path fill="#fff9e9" d="M9 11q0-6 6-6h27q-6 0-6 6v36l-5-4-4 4-5-4-4 4-5-4-4 4z" />
          <path d="M15 15h8m5 0h2M15 22h8m5 0h2M15 29h15m-15 6h9" />
          <circle fill="#ffcc83" cx="43" cy="35" r="12" />
          <path d="M46 30h-4a2.5 2.5 0 0 0 0 5h2a2.5 2.5 0 0 1 0 5h-4m3-12v2m0 10v2" />
        </>
      )}
    </svg>
  );
}

export function NaviResearchArtifacts(): React.JSX.Element {
  return (
    <section className="nv-research-artifacts nv-reveal" aria-label="Research-informed archetypes">
      <div className="nv-research-board">
        <div className="nv-trips">
          <div className="nv-trip-columns" aria-hidden="true">
            <span>What I learned</span>
            <span>Who I pictured</span>
            <span>What Navi could do</span>
          </div>
          <ol>
            {NAVI_ARCHETYPES.map(({ id, source, evidence, name, scenario, scope, productArea }) => (
              <li data-archetype-id={id} key={id}>
                <div>
                  <strong>{source}</strong>
                  {evidence}
                </div>
                <div className="nv-traveler">
                  <h4>
                    <JourneyIllustration stage={id === "ororo" ? "awareness" : id === "selina" ? "consideration" : "group"} />
                    {name}
                  </h4>
                  {scenario}
                </div>
                <div>
                  <strong>{scope}</strong>
                  {productArea}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <ProjectEvidenceDisclosure summary="View the booking journey">
          <figure id="nv-journey" aria-label="Journey-map excerpt" className="nv-journey-map">
            <figcaption>
              Choosing an activity
              <span>Our team’s planning notes</span>
            </figcaption>
            <div className="nv-journey-columns" aria-hidden="true">
              <span>Stage</span>
              <span>Traveler’s goal</span>
              <span>What Navi would show</span>
            </div>
            <ol className="nv-research-journey">
              {NAVI_JOURNEY_STAGES.map((stage) => (
                <li key={stage.id}>
                  <h4><JourneyIllustration stage={stage.id} />{stage.label}</h4>
                  <dl>
                    <div>
                      <dt>Traveler’s goal</dt>
                      <dd>{stage.action}</dd>
                    </div>
                    <div>
                      <dt>What Navi would show</dt>
                      <dd>{stage.productNeed}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
          </figure>

          <figure aria-label="Individual booking-flow excerpt" className="nv-booking-flow">
            <figcaption>
              Proposed booking flow
              <span>Individual reservation</span>
            </figcaption>
            <ol className="nv-research-booking">
              {NAVI_BOOKING_STEPS.map((step, index) => (
                <li key={step.id} data-step-id={step.id}>
                  <span className="nv-research-step" aria-hidden="true">{index + 1}</span>
                  {step.label}
                </li>
              ))}
            </ol>
            <p className="nv-cost-note">
              <strong>We planned to show the total at step 4.</strong> In my demo,
              “Reserve now” takes you straight to a sample confirmation.
            </p>
          </figure>
        </ProjectEvidenceDisclosure>
      </div>
    </section>
  );
}
