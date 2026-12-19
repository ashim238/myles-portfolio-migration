import { describe, expect, it } from "vitest";
import { EXPERIENCES } from "../demo-data";
import { experienceMatcher } from "../experience-search";

function matches(query: string) {
  return EXPERIENCES.filter(experienceMatcher(query)).map(item => item.slug);
}

describe("Navi experience search", () => {
  it("offers both classes for the proposed discovery task without assuming an order", () => {
    expect(matches("cooking").sort()).toEqual(["astoria-greek-baking", "bedstuy-soul-food-cooking"]);
  });

  it.each(["cooking in Bed-Stuy", "BED STUY cooking", "Bedstuy cooking", "cooking in Bedford–Stuyvesant"])(
    "matches the cooking class for %s", query => {
      expect(matches(query)).toEqual(["bedstuy-soul-food-cooking"]);
    },
  );

  it("finds listings by neighborhood even without the nickname in their title", () => {
    expect(matches("Bed-Stuy")).toEqual(["bedstuy-bracelet-making", "bedstuy-soul-food-cooking"]);
    expect(matches("LIC")).toEqual(matches("Long Island City"));
    expect(matches("LES")).toEqual(matches("Lower East Side"));
  });

  it.each(["cooking in Astoria", "  COOKING  classes in  astoria ", "Astoria, baking", "cooking Queens"])(
    "matches the pastry class for %s", query => {
      expect(matches(query)).toEqual(["astoria-greek-baking"]);
    },
  );

  it("matches every category with its neighborhood, including multiword names", () => {
    for (const item of EXPERIENCES) {
      const filtered = EXPERIENCES.filter(
        e => e.category === item.category && e.neighborhood === item.neighborhood,
      );
      expect(matches(item.category + " in " + item.neighborhood)).toEqual(filtered.map(e => e.slug));
    }
  });

  it("preserves partial title matching, genuine empty results and clearing", () => {
    expect(matches("prosp")).toEqual(["prospect-park-carriage"]);
    expect(matches("art in East Flatbush")).toEqual([]);
    expect(matches("cooking in Chelsea")).toEqual([]);
    expect(matches("astoria xyz")).toEqual([]);
    expect(matches("!!!")).toEqual([]);
    expect(matches("  ")).toEqual(EXPERIENCES.map(item => item.slug));
  });
});
