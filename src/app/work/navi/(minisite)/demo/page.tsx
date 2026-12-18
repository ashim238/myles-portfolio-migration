import { Suspense } from "react";
import { FeedView } from "./FeedView";
import { CATEGORIES, EXPERIENCES } from "@/lib/navi/demo-data";
import { toExperienceSummary } from "@/lib/navi/experience-summary";

export default function FeedPage() {
  return (
    <Suspense fallback={<p role="status">Loading experiences…</p>}>
      <FeedView
        experiences={EXPERIENCES.map(toExperienceSummary)}
        categories={[...CATEGORIES]}
      />
    </Suspense>
  );
}
