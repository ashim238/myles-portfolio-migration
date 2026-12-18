import { Suspense } from "react";
import { SearchView } from "./SearchView";
import { EXPERIENCES } from "@/lib/navi/demo-data";
import { toExperienceSummary } from "@/lib/navi/experience-summary";

export default function SearchPage() {
  return (
    <Suspense fallback={<p role="status">Loading experiences…</p>}>
      <SearchView experiences={EXPERIENCES.map(toExperienceSummary)} />
    </Suspense>
  );
}
