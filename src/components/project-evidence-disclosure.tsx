import type { ReactNode } from "react";

export function ProjectEvidenceDisclosure({
  summary,
  children,
}: {
  summary: string;
  children: ReactNode;
}) {
  return (
    // A fragment link can cause the browser to set "open" before hydration.
    <details className="project-evidence-disclosure" suppressHydrationWarning>
      <summary>
        <span>{summary}</span>
        <span className="project-evidence-disclosure-mark" aria-hidden="true" />
      </summary>
      <div className="project-evidence-disclosure-content">{children}</div>
    </details>
  );
}
