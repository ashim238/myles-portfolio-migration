import type { ExperienceSummary } from "./experience-summary";
import { slugify } from "./slug";

type SearchFields = Pick<ExperienceSummary, "title" | "category" | "neighborhood" | "borough">;

// Use the listing's location even when the short name isn't in its title.
const neighborhoodAliases: Record<string, string> = {
  "Bedford-Stuyvesant": "Bed-Stuy BedStuy",
  "Long Island City": "LIC",
  "Lower East Side": "LES",
};

export function experienceMatcher(query: string) {
  if (!query.trim()) return () => true;

  // Use the same punctuation and accent folding as Navi's neighborhood URLs.
  const words = slugify(query).split("-");
  const terms = words
    .filter(word => word && (words.length === 1 || (word !== "in" && word !== "and")))
    .map(word => word === "classes" ? "class" : word);

  return ({ title, category, neighborhood, borough }: SearchFields) => {
    const aliases = neighborhoodAliases[neighborhood] ?? "";
    const tokens = slugify([title, category, neighborhood, borough, aliases].join(" ")).split("-");
    // Match as people type, without treating "party" as a match for "art".
    return terms.length > 0 && terms.every(term => tokens.some(token => token.startsWith(term)));
  };
}
