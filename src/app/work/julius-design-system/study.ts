import type { ExhibitItem, JuliusStudy } from "../julius-study-types";

// Sources are in the November 13 Julius Portfolio Archive. The Aug 18 design
// critique inventories the 17 components. Dated decisions on Oct 1, Oct 7,
// Oct 28 and Nov 3 cover disabled states, motion, Indigo and sidebar keylines.
// The Nov 13 design-system hub log records the dialog answer and final choice.
const asset = (name: string) => `/projects/julius-design-system/${name}`;

// Use high-density renders of the November dialog. All three desktop
// alternatives lead to the same stacked buttons on a phone.
const desktopFooters: ExhibitItem[] = [
  {
    label: "Right aligned",
    src: asset("panel-right.webp"),
    alt: "Keep reviewing and Leave sit together at the right edge. Each button fits its label.",
    caption: "Both buttons fit their labels, leaving most of the row empty.",
  },
  {
    label: "Fill the row",
    src: asset("panel-fill.webp"),
    alt: "Two equal-width buttons span the footer, with a gap between them and padding at the edges.",
    caption: "We picked this layout for desktop. The buttons share the row and Indigo draws attention to “Leave.”",
  },
  {
    label: "Center the pair",
    src: asset("panel-center.webp"),
    alt: "Two equal-width buttons sit in the center with space left over on both sides.",
    caption: "Alexis suggested centering the pair, with room on either side.",
  },
];
const phoneFooters: ExhibitItem[] = [{
  label: "Stacked buttons",
  src: asset("panel-phone.webp"),
  alt: "On a phone, Keep reviewing and Leave each fill their own row.",
  caption: "I gave each button a full row so “Keep reviewing” could stay on one line.",
}];

export const systemStudy: JuliusStudy = {
  slug: "julius-design-system",
  title: "Julius Design System",
  summary: "I designed and coded components for the library the senior designer started. I also built a review form and interactive docs.",
  role: "Product design intern",
  team: "Alexis Li, senior designer",
  timeframe: "August to November 2026",
  goal: "Reuse components across career and hiring tools.",
  outcome: "We published 22 components. The website redesign used our second release.",
  proof: { label: "Try the component docs", href: asset("docs-preview/index.html"), newTab: true },
  cover: {
    kind: "image",
    title: "Inside the component library",
    src: asset("component-specimen.webp"),
    mobileSrc: asset("component-specimen-phone.webp"),
    alt: "A dark navigation sidebar, a region dropdown open to Southeast, and two buttons labeled Primary and Neutral.",
    caption: "I used a light Indigo background for the selected region and a solid Indigo fill to make the primary button easier to spot.",
  },
  chapters: [
    {
      id: "sidebar",
      stage: "Sidebar",
      title: "Fixing the sidebar in one place",
      paragraphs: [
        "Alexis had to realign the title, copyright, and collapse button when she used our sidebar in a client prototype. **Five product families shared that sidebar.** I could save other teams the same work by fixing it in the library.",
      ],
      after: [
        "I lined everything up with the navigation icons, labels, and controls. Now if we changed the padding, the title and footer would move with the icons.",
        "**We shipped the fix in November.** I added a browser test that checks the alignment with both regular and compact rows.",
      ],
    },
    {
      id: "site-menu",
      stage: "Site menu",
      title: "A menu that could scale down",
      paragraphs: [
        "I was on the fence about adding the website menu to the library. Then the team showed me client sites where a simpler version could work.",
        "On the Julius site, **Platform had to distinguish product suites from individual tools. Company only needed four links.** I made the headings, descriptions, and featured link optional.",
      ],
      exhibits: [{
        kind: "compare",
        title: "The website navigation menu",
        items: [
          {
            label: "Platform",
            src: asset("nav-platform.webp"),
            mobileSrc: asset("nav-platform-phone.webp"),
            alt: "Platform groups Workforce Planning and Career Navigation under Suites, and Career Map and All modules under Modules. Industries we serve sits below both groups.",
            caption: "After a review with Alexis, I took out the cards around each suite. I used spacing and type weight to show which links belonged together.",
          },
          {
            label: "Company",
            src: asset("nav-company.webp"),
            mobileSrc: asset("nav-company-phone.webp"),
            alt: "Company lists About Julius, How our data works, Responsible AI, and Contact.",
            caption: "I kept the four links in one list. The arrows mark the two that lead to the public Julius site.",
          },
        ],
      }],
    },
    {
      id: "color",
      stage: "Color",
      title: "Why I brought Indigo back",
      paragraphs: [
        "Early on, Alexis pointed out that Slate and Indigo were competing for attention. I thought we could drop Indigo from the primary buttons. Then I saw how easily “Request a demo” could get lost on a page full of Slate.",
      ],
      after: [
        "Alexis had made a case for keeping Indigo. Seeing the button in context changed my mind. **Indigo earned its place on the primary action.** We kept Slate for neutral buttons.",
        "I gave the color a name based on its job in the library. That let me update every primary button in one place.",
      ],
    },
    {
      id: "checks",
      stage: "Fields",
      title: "Making disabled controls easier to spot",
      paragraphs: [],
      examples: [{
        text: "A contrast check flagged the helper text under a disabled field. I darkened the text and the check passed. Then I put the field next to an editable one. **I could read both, but I could barely tell which one I could type in.**",
        trial: "fields",
      }, {
        text: "We’d been fading the entire button when it was disabled. The label could be easy to read on one background and hard to make out on another. I gave disabled buttons their own colors for light and dark surfaces and added a check for the old rule.",
        trial: "disabled-buttons",
      }],
    },
    {
      id: "dialog-review",
      stage: "Review",
      title: "A review form for component changes",
      paragraphs: [
        "Alexis had to dig through GitHub to find out what I wanted her eyes on. I built a review form in Claude so **she could see my question beside the options and leave a note.**",
      ],
      exhibits: [
        {
          kind: "compare", title: "Where the buttons should sit",
          items: desktopFooters, phoneItems: phoneFooters,
        },
        {
          kind: "image", title: "The question I sent Alexis",
          src: asset("dialog-question.webp"), mobileSrc: asset("dialog-question-phone.webp"),
          alt: "The form offers right alignment, a full row, or another suggestion, with space for a note.",
          caption: "Alexis liked the full row and asked to see a centered pair, too.",
          link: { label: "Open the review form", href: asset("dialog-review.html") },
        },
      ],
      after: [
        "I asked if the buttons should stay on the right or fill the row. Alexis suggested trying a centered pair, too. I liked how the full row put both choices right where I finished reading. **We chose it for a future release.**",
        "For changes we shipped, I put the component and its usage notes up for review together. Chromatic compared screenshots so we could spot anything else that had moved.",
      ],
    },
    {
      id: "shared-timing",
      stage: "Motion",
      title: "Choosing how components move",
      paragraphs: [
        "I found nine different animation durations in the library. After trying them side by side, I settled on three durations and three easing curves the team could mix and match.",
        "**Duration** sets how long a movement takes. **Easing** controls how it speeds up or slows down along the way.",
      ],
      after: [
        "I wanted the dialog to slow down as it opened and speed up as it closed. **I changed the easing** and kept the duration at 240 milliseconds.",
      ],
    },
    {
      id: "docs-site",
      stage: "Handoff",
      title: "A guide to the 22 components",
      paragraphs: [
        "I worked on roughly 30 components during my internship. **We published 22 across two releases.** I built a docs site where teammates could try each one and see when to use it.",
      ],
      after: [
        "The team used our second release for the website redesign. On my last day, November 13, I tested the docs against that release and handed over a site ready to host.",
      ],
    },
  ],
};
