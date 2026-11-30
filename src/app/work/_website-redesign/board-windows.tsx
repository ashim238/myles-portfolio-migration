/* Excerpts from the November Workforce Boards page: wb-gaps, wb-role, and
   wb-catalog in the archived windows-gen.mjs. The occupations are separate examples. */
import type { ReactNode } from "react";
import "./board-windows.css";

function Window({ name, subject, children }: { name: string; subject: string; children: ReactNode }) {
  return (
    <div className="jw-window">
      <div className="jw-window-bar"><span aria-hidden="true">● ● ●</span>{name}</div>
      <p className="jw-window-context">{subject}</p>
      <div className="jw-window-content">{children}</div>
    </div>
  );
}

export function BoardWindows() {
  return (
    <figure className="jw-board-spread">
      <ol aria-label="Three product views from the Workforce Boards page">
        <li>
          <h3>Local hiring</h3>
          <Window name="Supply and Demand Analyzer" subject="No local training program">
            <table className="jw-gap-chart">
              <caption>Job postings per year</caption>
              <tbody>
                <tr><th scope="row">Pipefitter<span aria-hidden="true" className="jw-demand-track"><i style={{ width: "82.7%" }} /></span></th><td>430</td></tr>
                <tr><th scope="row">Wind Turbine Technician<span aria-hidden="true" className="jw-demand-track"><i style={{ width: "40.4%" }} /></span></th><td>210</td></tr>
              </tbody>
            </table>
          </Window>
        </li>
        <li>
          <h3>Career guidance</h3>
          <Window name="Career Map" subject="Electrical Apprentice">
            <dl className="jw-requirements">
              <div><dt>Level</dt><dd>Entry level</dd></div>
              <div><dt>Education</dt><dd>High school diploma or GED</dd></div>
              <div><dt>Training</dt><dd>Apprenticeship and on-the-job</dd></div>
              <div><dt>Skills</dt><dd><ul>{["Safety codes", "Wiring", "Conduit bending"].map(skill => <li key={skill}>{skill}</li>)}</ul></dd></div>
            </dl>
          </Window>
        </li>
        <li>
          <h3>Training options</h3>
          <Window name="Training Catalog" subject="Programs for Electrical Apprentice">
            <table className="jw-catalog"><thead><tr><th scope="col">Program and provider</th><th scope="col">Length</th></tr></thead>
              <tbody><tr><td><b>Electrical Pre-Apprenticeship</b><span>Riverton Trades Center</span></td><td>6 weeks</td></tr>
              <tr><td><b>OSHA 30 Construction Safety</b><span>Northline Safety Training</span></td><td>4 days</td></tr></tbody>
            </table>
          </Window>
        </li>
      </ol>
      <figcaption>Sample data from the Riverton County prototype.</figcaption>
    </figure>
  );
}
