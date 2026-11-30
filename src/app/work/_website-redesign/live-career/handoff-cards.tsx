import type { ReactNode } from "react";
import "./handoff-cards.css";

// These are the cm-region and cm-sector windows from the November BuiltToFit cards.
// Their example data comes from the archived qjtJobHeaderWindowHTML and mapGridWindowHTML.
const levels = [
  ["Senior", "Line Supervisor", "Wind Site Lead", "Solar Crew Lead"],
  ["Mid", "Line Installer", "Turbine Technician", "Solar Installer"],
  ["Entry", "Line Helper", "Turbine Trainee", "Solar Helper"],
] as const;

function ModuleCard({ name, subject, caption, children }: {
  name: string;
  subject: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <figure className="jcm-fit-card">
      <div className="jcm-fit-window">
        <div className="jcm-fit-bar"><i aria-hidden="true" />{name}</div>
        <div className="jcm-fit-context">Riverton County <span aria-hidden="true">·</span> <strong>{subject}</strong></div>
        {children}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function HandoffCards() {
  return (
    <section className="jcm-fit" aria-label="Adapt the experience">
      <h3>Adapt the experience</h3>
      <div className="jcm-fit-grid">
        <ModuleCard name="Quality Jobs Tracker" subject="Line Installer" caption="From statewide to county">
          <div className="jcm-fit-pay">
            <div className="jcm-fit-job"><strong>Line Installer</strong> <span>Good job</span></div>
            <div className="jcm-fit-wage"><strong>$41.80</strong> /hr median</div>
            <dl><div><dt>Union job</dt><dd>Yes</dd></div><div><dt>Time to become</dt><dd>3.5 yr program</dd></div></dl>
            <div className="jcm-fit-tabs" aria-hidden="true"><b>Overview</b><span>Skills</span><span>Training</span><span>Employers</span></div>
          </div>
        </ModuleCard>
        <ModuleCard name="Career Map" subject="Energy" caption="Built around an industry">
          <div className="jcm-fit-map">
            <table aria-label="Energy jobs by career family and level">
              <colgroup><col className="jcm-fit-level" /><col span={3} /></colgroup>
              <thead><tr><td /><th scope="col">Power line</th><th scope="col">Wind</th><th scope="col">Solar</th></tr></thead>
              <tbody>{levels.map(([level, ...roles]) => (
                <tr key={level}>
                  <th scope="row">{level}</th>
                  {roles.map(role => <td key={role}><span>{role}</span></td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </ModuleCard>
      </div>
    </section>
  );
}
