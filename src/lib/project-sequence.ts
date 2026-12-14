import type { Project } from "@/lib/content";

const PROJECT_SEQUENCE = {
  "julius-design-system": {
    nextSlug: "julius-website",
    bridge: "I designed the Julius website to show how a college could use local hiring data to decide which jobs to train people for.",
  },
  "julius-website": {
    nextSlug: "fresh-greens",
    bridge: "For Fresh Greens, I designed and built a navigation prototype around what six Black drivers told me about planning a trip.",
  },
  "fresh-greens": {
    nextSlug: "navi",
    bridge:
      "I also explored routing through neighborhood discovery and local booking.",
  },
  navi: {
    nextSlug: "understandingfafsa",
    bridge:
      "I turned an audit of 120 newsletter sends into a modular system a non-designer could run each week.",
  },
  understandingfafsa: {
    nextSlug: "tiktok",
    bridge:
      "At TikTok, I designed static catalog templates for different product categories, keeping the product slots fixed while the visual systems changed.",
  },
  tiktok: {
    nextSlug: "fresh-greens",
    bridge:
      "Fresh Greens is a route-planning prototype shaped by interviews with Black drivers.",
  },
} as const satisfies Record<string, { nextSlug: string; bridge: string }>;

export type ResolvedNextProject = {
  project: Project;
  bridge: string;
};

export function resolveNextProject(
  currentSlug: string,
  projects: readonly Project[],
): ResolvedNextProject | null {
  const route = PROJECT_SEQUENCE[currentSlug as keyof typeof PROJECT_SEQUENCE];
  if (!route) return null;

  const project = projects.find(
    (candidate) =>
      candidate.slug === route.nextSlug && candidate.status === "published",
  );

  return project ? { project, bridge: route.bridge } : null;
}
