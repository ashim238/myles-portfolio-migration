export type NaviArchetype = {
  id: "cain" | "ororo" | "selina";
  name: string;
  source: string;
  evidence: string;
  scenario: string;
  productArea: string;
  scope: "In the demo" | "Planned";
};

export type NaviJourneyStage = {
  id: "awareness" | "consideration" | "decision";
  label: string;
  action: string;
  productNeed: string;
};

export type NaviBookingStep = {
  id: "discover" | "detail" | "schedule" | "cost" | "confirm";
  label: string;
};

// The first two findings are from columns L and M of the resident survey.
// The names and trips are illustrative, not survey participants.
export const NAVI_ARCHETYPES = [
  {
    id: "ororo",
    name: "Ororo",
    source: "Resident survey",
    evidence: "11 of 14 wanted recommendations for lesser-known places.",
    scenario: "Wants to try a local favorite a few blocks or a train ride away.",
    productArea: "Browse activities by neighborhood.",
    scope: "In the demo",
  },
  {
    id: "selina",
    name: "Selina",
    source: "Resident survey",
    evidence: "6 of 14 would consider local events if they fit their schedule.",
    scenario: "Has one free afternoon in New York.",
    productArea: "Filter activities by duration.",
    scope: "In the demo",
  },
  {
    id: "cain",
    name: "Cain",
    source: "Market research and informal chats",
    evidence: "On family trips and girls’ trips, one person may book for everyone.",
    scenario: "Is picking an activity for the whole group.",
    productArea: "Make a group reservation.",
    scope: "Planned",
  },
] as const satisfies readonly NaviArchetype[];

export const NAVI_JOURNEY_STAGES = [
  { id: "awareness", label: "Awareness", action: "Find things to do beyond the usual tourist spots.", productNeed: "Activities grouped by neighborhood." },
  { id: "consideration", label: "Consideration", action: "See if the activity fits the trip.", productNeed: "The host, available times, and what to bring." },
  { id: "decision", label: "Decision", action: "Know the cost before booking.", productNeed: "A booking summary with the full price." },
] as const satisfies readonly NaviJourneyStage[];

export const NAVI_BOOKING_STEPS = [
  { id: "discover", label: "Pick a neighborhood" },
  { id: "detail", label: "Explore an activity" },
  { id: "schedule", label: "Choose a time" },
  { id: "cost", label: "Review the total" },
  { id: "confirm", label: "Confirm booking" },
] as const satisfies readonly NaviBookingStep[];
