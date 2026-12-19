/**
 * Survey highlights transcribed from
 * content/data/🔍 Reimagining NYC Tourism_…(Responses).xlsx
 * 14 resident responses to the Google Form (column J). The separate
 * business questionnaire and NYC Tourism conversation are outside this sample.
 */

export type SurveyStat = {
  id: "overcrowding" | "authentic";
  count: number;
  value: number;
  label: string;
  caption: string;
};

export const NAVI_SURVEY_STATS = [
  {
    id: "overcrowding",
    count: 10,
    value: 71,
    label: "71%",
    caption: "were concerned about overcrowding and overtourism",
  },
  {
    id: "authentic",
    count: 7,
    value: 50,
    label: "50%",
    caption: "were concerned about a lack of authentic experiences",
  },
] as const satisfies readonly SurveyStat[];

export const NAVI_SURVEY_META = {
  responseCount: 14,
  source:
    "Reimagining NYC Tourism: A More Meaningful & Sustainable Experience (resident survey)",
} as const;
