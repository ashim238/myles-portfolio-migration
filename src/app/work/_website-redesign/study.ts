import type { Exhibit } from "../julius-study-types";

export const websiteMeta = {
  "slug": "julius-website",
  "title": "Julius Website",
  "summary": "I designed and built a working website for leadership review, with roughly 14 high-fidelity designs including alternates. Workforce Boards gave the team a template for its other audiences."
};

export const navigationOriginals = [
  { label: "September site tree", src: "/projects/julius-website/early-tree.webp", alt: "September site tree showing five dataset pages under Labor Market Intelligence." },
  { label: "October Solutions hub", src: "/projects/julius-website/solution-rows.webp", alt: "October Solutions page showing the five audiences and the shared data behind them." },
];

export const websiteSources = {
  "process": {
    "kind": "compare",
    "title": "From a screenshot slot to a storyboard",
    "items": [
      {
        "label": "Wireframe",
        "src": "/projects/julius-website/pathway-wireframe.webp",
        "alt": "A striped Career Map screenshot placeholder sits below the introduction on the Pathway Intelligence wireframe.",
        "caption": "I left room for one Career Map screenshot below the demo button."
      },
      {
        "label": "Storyboard",
        "src": "/projects/julius-website/storyboard.webp",
        "alt": "Six original storyboard frames move from a field of occupations to a Painting Apprentice, their role card, and a connection to a Commercial Painter.",
        "caption": "My first storyboard followed a Painting Apprentice on the path to Commercial Painter.",
        "mobileSrc": "/projects/julius-website/storyboard-phone.webp"
      }
    ]
  },
  "boards": {
    "kind": "compare",
    "title": "Two excerpts from the Workforce Boards page",
    "items": [
      {
        "label": "Discuss a role",
        "src": "/projects/julius-website/wb-role.webp",
        "alt": "Role requirements and a job-quality window show the Electrical Apprentice requirements and an example wage for Journey Electrician.",
        "caption": "Entry requirements and a county wage comparison, using sample data.",
        "mobileSrc": "/projects/julius-website/wb-role-phone.webp"
      },
      {
        "label": "Connect to training",
        "src": "/projects/julius-website/training.webp",
        "alt": "A six-week electrical pre-apprenticeship in the Training Catalog is followed by an Electrical Fundamentals course and its lessons.",
        "caption": "A six-week program and a sample lesson on safety codes.",
        "mobileSrc": "/projects/julius-website/training-phone.webp"
      }
    ]
  },
  "sectors": {
    "kind": "compare",
    "title": "Three ways to browse the sectors",
    "items": [
      {
        "label": "Galaxy",
        "src": "/projects/julius-website/galaxy-detail.webp",
        "alt": "Cell Culture Technician is highlighted on the Biotechnology cluster of jobs.",
        "caption": "I reused the job dots from the homepage. Seeing them all together gave the galaxy a sense of scale, but it was hard to tell at first glance that you could hover over a dot to see a role.",
        "mobileSrc": "/projects/julius-website/galaxy-phone.webp"
      },
      {
        "label": "Index",
        "src": "/projects/julius-website/dictionary.webp",
        "alt": "An index links to industry categories, with individual entries for data centers, broadband, cybersecurity, and software.",
        "caption": "The index was easier to scan by sector name. Once I listed roles and descriptions under each sector, though, fewer sectors fit on screen and the page started to feel like a reference tool.",
        "mobileSrc": "/projects/julius-website/dictionary-phone.webp"
      },
      {
        "label": "Grid",
        "src": "/projects/julius-website/grid.webp",
        "alt": "A grid of sector cards groups coverage including broadband, nuclear, wind, and solar.",
        "caption": "With the cards closed, you could see solar, wind, nuclear, and broadband together. If solar caught your eye, you could open just that card for the jobs.",
        "mobileSrc": "/projects/julius-website/grid-directions-phone.webp"
      }
    ]
  }
} satisfies Record<string, Exhibit>;
