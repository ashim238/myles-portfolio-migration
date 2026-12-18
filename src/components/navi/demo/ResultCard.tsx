"use client";

import { ExperienceCard } from "./ExperienceCard";
import type { ExperienceSummary } from "@/lib/navi/experience-summary";

export function ResultCard(props: {
  experience: ExperienceSummary;
  href: string;
  onNavigate?: () => void;
  onHover?: (slug: string | undefined) => void;
  headingLevel?: 2 | 3;
}) {
  return <ExperienceCard {...props} variant="result" />;
}
