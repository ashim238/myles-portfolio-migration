import badges from "../../content/data/navi_airbnb_heuristic/images/image2.png";
import amenities from "../../content/data/navi_airbnb_heuristic/images/image11.png";
import listings from "../../content/data/navi_airbnb_heuristic/images/image5.png";

// Original figures 12, 13, and 3 from the separate Fall 2025 evaluation.
// Each preview frames a detail. The viewer keeps the full annotated figure.
export const NAVI_HEURISTIC_INSIGHTS = [
  {
    id: "guest-favorite",
    headline: "The same badge everywhere",
    body: "All six listings had a “Guest favorite” badge. We couldn’t tell why only some had a trophy.",
    image: badges,
    width: 1222,
    height: 920,
    alt: "Six Guest favorite listings, some with a trophy and others without one.",
  },
  {
    id: "family-filters",
    headline: "One clue for parents",
    body: "A crib was the only option we found for families in this menu. That left us guessing about stays with older kids.",
    image: amenities,
    width: 1134,
    height: 1298,
    alt: "Airbnb’s amenities menu with Crib under Features.",
  },
  {
    id: "visual-clutter",
    headline: "Listings that looked alike",
    body: "The living rooms looked almost identical. One apartment was in Carolina and the other was in San Juan.",
    image: listings,
    width: 1484,
    height: 1184,
    alt: "Annotated search results comparing apartments in Carolina and San Juan with similar layouts.",
  },
] as const;
