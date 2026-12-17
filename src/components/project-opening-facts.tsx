import { CommandIcon } from "@/components/myles-97/command-icon";

type ProjectOpeningFactsProps = {
  role: string;
  team?: string;
  goal: string;
  outcome: string;
  proof: {
    label: string;
    href: string;
    newTab?: boolean;
    source?: string;
  };
};

export function ProjectOpeningFacts({
  role,
  team,
  goal,
  outcome,
  proof,
}: ProjectOpeningFactsProps) {
  const proofSource = proof.source ?? "Open proof";
  const facts = [
    { label: "Role", value: role },
    ...(team ? [{ label: "Team", value: team }] : []),
    { label: "Goal", value: goal },
    { label: "Outcome", value: outcome },
  ];

  return (
    <section className="project-opening-facts" aria-label="Project summary">
      <dl className="project-opening-facts-list">
        {facts.map((fact) => (
          <div className="project-opening-facts-row" key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <a
        className="project-opening-facts-action reader-control"
        aria-label={proof.newTab ? `${proof.label} (opens in a new tab)` : `${proofSource}: ${proof.label}`}
        target={proof.newTab ? "_blank" : undefined}
        rel={proof.newTab ? "noopener noreferrer" : undefined}
        href={proof.href}
      >
        {!proof.newTab && <span className="project-opening-facts-action-label">{proofSource}</span>}
        <span className="project-opening-facts-action-text">{proof.label}</span>
        <CommandIcon name={proof.newTab ? "external" : "next"} />
      </a>
    </section>
  );
}
