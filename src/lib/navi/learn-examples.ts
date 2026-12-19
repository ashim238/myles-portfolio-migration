// Short examples for the portfolio, separate from the studio map geometry
// and the sample experiences in the booking demo. Keys match the map IDs.
type LearnExample = {
  place: string;
  note: string;
  source: string;
  href: string;
};

export const LEARN_EXAMPLES: Record<string, LearnExample> = {
  chelsea: {
    place: "The High Line",
    note: "Look for the letters NBC above the brick arches by Chelsea Market. Freight trains once brought ingredients here for the Nabisco bakery.",
    source: "High Line guide (PDF)",
    href: "https://files.thehighline.org/pdf/fhl-self-guided-visit.pdf",
  },
  chinatown: {
    place: "Wing on Wo",
    note: "This porcelain shop has been in Chinatown for over a century. You’ll also find zines from artists and small presses here.",
    source: "The W.O.W. Project",
    href: "https://www.wowprojectnyc.org/fcwl-2026",
  },
  fidi: {
    place: "Federal Hall",
    note: "George Washington took his first oath of office near where his statue stands today. The building behind it came decades later.",
    source: "National Park Service",
    href: "https://www.nps.gov/places/000/federal-hall-national-memorial.htm",
  },
  gv: {
    place: "Christopher Park",
    note: "From the park, you can see the Stonewall Inn and the streets where the 1969 uprising took place.",
    source: "National Park Service",
    href: "https://www.nps.gov/places/christopher-park.htm",
  },
  harlem: {
    place: "The Apollo",
    note: "At Amateur Night, the audience helps pick the winner. If a performer wins you over, make some noise.",
    source: "Amateur Night at the Apollo",
    href: "https://www.apollotheater.org/amateur-night",
  },
  inwood: {
    place: "Inwood Hill Park",
    note: "Take the Blue Trail through the woods to Overlook Meadow. You can see the Palisades across the Hudson from there.",
    source: "NYC Parks trail guide (PDF)",
    href: "https://www.nycgovparks.org/pagefiles/107/Inwood-Hill-Park-Trail-Guide__57d30fccacf4d.pdf",
  },
  les: {
    place: "Essex Market",
    note: "Before the market moved indoors, vendors rented pushcarts by the day and sold everything from herring to hats on these streets.",
    source: "Essex Market history",
    href: "https://www.essexmarket.nyc/our-story",
  },
  midtown: {
    place: "Grand Central",
    note: "Bring a friend to the Whispering Gallery. Stand in opposite corners and try talking to each other in a whisper.",
    source: "Grand Central Terminal",
    href: "https://grandcentralterminal.com/what-to-see/",
  },
  soho: {
    place: "The Earth Room",
    note: "Head up to the second floor of 141 Wooster Street. Walter De Maria filled a room here with 22 inches of soil in 1977.",
    source: "Dia Art Foundation",
    href: "https://www.diaart.org/visit/visit-our-locations-sites/walter-de-maria-the-new-york-earth-room-new-york-united-states",
  },
  tribeca: {
    place: "The Flea",
    note: "This theater on Thomas Street gives Black, brown, and queer artists space and funding to try out new work.",
    source: "The Flea’s mission",
    href: "https://theflea.org/mission-values",
  },
  ues: {
    place: "Cooper Hewitt",
    note: "The museum’s garden was once part of the Carnegie mansion. Landscape architect Walter Hood helped turn it into a gathering place.",
    source: "Cooper Hewitt garden",
    href: "https://www.cooperhewitt.org/garden/",
  },
  uws: {
    place: "Hall of Ocean Life",
    note: "At the American Museum of Natural History, look up when you enter the hall. The blue whale model overhead is 94 feet long.",
    source: "Museum guide",
    href: "https://www.amnh.org/exhibitions/permanent/ocean-life",
  },
};
