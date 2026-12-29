import type { Project } from "@/lib/content";

const PROJECT_INTROS: Record<string, string> = {
  "julius-design-system":
    "I designed and coded components for the Julius library. Our team published 22 components across two releases.",
  "julius-website":
    "I used demand for pipefitters to show how a college could decide whether to offer a new training program.",
  "fresh-greens":
    "After talking with six Black drivers, I built a prototype that lets you compare how much daylight you’d have on each route.",
  navi:
    "My team designed a way to find and book local activities in New York City. I built the demo in React.",
  understandingfafsa:
    "Another designer and I reviewed more than 120 newsletters. I built Mailchimp templates so Kim, the editor, could put each issue together herself.",
  tiktok:
    "I designed three catalog ad templates for fashion brands. TikTok included Light Academia in its launch library.",
};

export type ResolvedNextProject = {
  project: Project;
  bridge: string;
};

export function resolveNextProject(
  currentSlug: string,
  projects: readonly Project[],
): ResolvedNextProject | null {
  // Follow the order supplied by getPublishedProjects, including new studies.
  const current = projects.findIndex((project) => project.slug === currentSlug);
  if (current < 0 || projects.length < 2) return null;

  const project = projects[(current + 1) % projects.length];
  if (project.status !== "published") return null;

  return {
    project,
    bridge: PROJECT_INTROS[project.slug] ?? project.summary,
  };
}
