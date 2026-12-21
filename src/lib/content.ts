import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import sharp from "sharp";
import { parseProjectStatus } from "@/lib/project-status.mjs";

export type ProjectStatus = ReturnType<typeof parseProjectStatus>;

export type ProjectImage = {
  src: string;
  alt?: string;
  width: number;
  height: number;
};

export type ProjectSection = {
  title: string;
  bodyHtml: string;
  images: ProjectImage[];
  colors?: string[];
};

const publicDir = path.join(process.cwd(), "public");
const imageDimensionsCache = new Map<string, { width: number; height: number }>();
const FALLBACK_DIMENSIONS = { width: 1400, height: 900 };

export async function readImageDimensions(
  src: string,
): Promise<{ width: number; height: number }> {
  if (!src.startsWith("/")) return FALLBACK_DIMENSIONS;
  const cached = imageDimensionsCache.get(src);
  if (cached) return cached;

  const filePath = path.join(publicDir, src);
  try {
    const meta = await sharp(filePath).metadata();
    const width = meta.width ?? FALLBACK_DIMENSIONS.width;
    const height = meta.height ?? FALLBACK_DIMENSIONS.height;
    const dims = { width, height };
    imageDimensionsCache.set(src, dims);
    return dims;
  } catch (err) {
    console.warn(
      `[content] Could not read image dimensions for ${src}; using fallback. ` +
        `(${err instanceof Error ? err.message : "unknown error"})`,
    );
    imageDimensionsCache.set(src, FALLBACK_DIMENSIONS);
    return FALLBACK_DIMENSIONS;
  }
}

export type Project = {
  slug: string;
  title: string;
  summary: string;
  cardSummary?: string;
  role: string;
  timeframe: string;
  status: ProjectStatus;
  order: number;
  tags: string[];
  coverImage?: string;
  coverAlt?: string;
  highlightQuote?: string;
  outcomeMetricLabel?: string;
  outcomeMetricValue?: string;
  outcomeLead?: string;
  outcomeRest?: string;
  sections: ProjectSection[];
  bodyHtml: string;
};

const projectsDirectory = path.join(process.cwd(), "content", "projects");

type ProjectFrontmatter = Omit<Project, "bodyHtml">;

async function parseProjectSections(
  data: Record<string, unknown>,
): Promise<ProjectSection[]> {
  if (!Array.isArray(data.sections)) {
    return [];
  }

  const sections: ProjectSection[] = [];

  for (const section of data.sections) {
    if (!section || typeof section !== "object") {
      continue;
    }

    const record = section as Record<string, unknown>;
    const title = String(record.title ?? "").trim();
    const body = String(record.body ?? "").trim();

    if (!title || !body) {
      continue;
    }

    const rawImages: Array<{ src: string; alt?: string }> = [];
    const sectionImages = record.images;
    if (Array.isArray(sectionImages)) {
      for (const image of sectionImages) {
        if (typeof image === "string" && image.trim()) {
          rawImages.push({ src: image.trim() });
          continue;
        }
        if (image && typeof image === "object") {
          const imageRecord = image as Record<string, unknown>;
          const src = String(imageRecord.src ?? "").trim();
          if (src) {
            rawImages.push({
              src,
              alt: imageRecord.alt ? String(imageRecord.alt) : undefined,
            });
          }
        }
      }
    }

    if (record.image && typeof record.image === "string") {
      const src = record.image.trim();
      if (src) {
        rawImages.push({
          src,
          alt: record.imageAlt ? String(record.imageAlt) : undefined,
        });
      }
    }

    const images: ProjectImage[] = await Promise.all(
      rawImages.map(async (img) => {
        const { width, height } = await readImageDimensions(img.src);
        return { ...img, width, height };
      }),
    );

    const colors: string[] = [];
    if (Array.isArray(record.colors)) {
      for (const c of record.colors) {
        const hex = String(c).trim();
        if (hex) colors.push(hex);
      }
    }

    sections.push({
      title,
      bodyHtml: marked.parse(body) as string,
      images,
      ...(colors.length > 0 ? { colors } : {}),
    });
  }

  return sections;
}

async function parseProjectFrontmatter(
  data: Record<string, unknown>,
): Promise<ProjectFrontmatter> {
  const status = parseProjectStatus(data.status);

  const project = {
    slug: String(data.slug ?? ""),
    title: String(data.title ?? ""),
    summary: String(data.summary ?? ""),
    cardSummary: typeof data.cardSummary === "string" ? data.cardSummary.trim() || undefined : undefined,
    role: String(data.role ?? ""),
    timeframe: String(data.timeframe ?? ""),
    status,
    order: Number(data.order ?? 999),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    coverAlt: data.coverAlt ? String(data.coverAlt) : undefined,
    coverImage: data.coverImage ? String(data.coverImage) : undefined,
    highlightQuote: data.highlightQuote ? String(data.highlightQuote) : undefined,
    outcomeMetricLabel: data.outcomeMetricLabel
      ? String(data.outcomeMetricLabel)
      : undefined,
    outcomeMetricValue: data.outcomeMetricValue
      ? String(data.outcomeMetricValue)
      : undefined,
    outcomeLead: data.outcomeLead ? String(data.outcomeLead) : undefined,
    outcomeRest: data.outcomeRest ? String(data.outcomeRest) : undefined,
    sections: await parseProjectSections(data),
  };

  if (!project.slug || !project.title || !project.summary) {
    throw new Error("Project frontmatter requires slug, title, and summary.");
  }

  return project;
}

export async function getAllProjects(): Promise<Project[]> {
  const files = await fs.readdir(projectsDirectory);
  const markdownFiles = files.filter(
    (file) => file.endsWith(".md") && !file.startsWith("_"),
  );

  const projects = await Promise.all(
    markdownFiles.map(async (fileName) => {
      const fullPath = path.join(projectsDirectory, fileName);
      const source = await fs.readFile(fullPath, "utf-8");
      const { data, content } = matter(source);
      const frontmatter = await parseProjectFrontmatter(data);

      return {
        ...frontmatter,
        bodyHtml: await marked.parse(content),
      };
    }),
  );

  return projects.sort((a, b) => a.order - b.order);
}

export async function getPublishedProjects(): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects.filter((project) => project.status === "published");
}

export async function getDraftProjects(): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects.filter((project) => project.status === "draft");
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getAllProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export type PlayState = "live" | "testing" | "complete" | "archived";

export type PlayImage = {
  src: string;
  alt: string;
  label: string;
  width: number;
  height: number;
};

export type PlayEntry = {
  slug: string;
  title: string;
  hook: string;
  /** Optional longer paragraph. Some entries only need the hook. */
  exploration?: string;
  interaction?: {
    title: string;
    steps: readonly string[];
  };
  question: string;
  medium: string;
  state: PlayState;
  whatChanged: string;
  next?: string;
  updated: string;
  process?: readonly string[];
  tags: string[];
  year?: string;
  context: string;
  /** Interactive embed (iframe). For digital / browser-runnable pieces. */
  embedPath?: string;
  /** Image-based media. For physical / 3D / printed work. */
  images?: PlayImage[];
  /** Specimen dossier metadata — renders a museum-card treatment. */
  specimen?: {
    designation: string;
    classification: string;
    material: string;
    status: string;
  };
};

export const playEntries: PlayEntry[] = [
  {
    slug: "igor",
    title: "IGOR",
    hook:
      "I painted a new cover for Tyler, The Creator’s IGOR. The blond wig and blue jacket come from his stage persona. Behind the sunglasses, I kept his face expressionless.",
    question:
      "How could I get the energy of IGOR’s stage shows and the heartbreak on the record into the same portrait?",
    medium: "Album artwork and packaging",
    state: "complete",
    whatChanged:
      "I carried the portrait over to the record sleeve, CD, stickers, and Spotify screens. For the pin, I used just the words “Vote 4 Igor.”",
    updated: "November 2026",
    tags: ["Illustration", "Album packaging"],
    context: "Design and art direction by Myles Ashitey",
    images: [
      {
        src: "/play/igor/cd-package.webp",
        label: "CD package",
        alt: "A pink jewel case and matching disc show IGOR in profile, wearing a blond wig, dark sunglasses, and a blue jacket.",
        width: 2048, height: 1365,
      },
      {
        src: "/play/igor/sketch.webp",
        label: "First sketch",
        alt: "Blue line drawing of the wig, glasses, and upturned collar. Loose construction lines cross the cheek and neck.",
        width: 1456, height: 2048,
      },
      {
        src: "/play/igor/portrait.webp",
        label: "Painted portrait",
        alt: "The finished portrait faces right against brushy pink, with blue sketch marks still visible over the cheek and hair.",
        width: 1533, height: 2048,
      },
      {
        src: "/play/igor/record-sleeve.webp",
        label: "Record sleeve",
        alt: "Square pink record sleeve against black. The painted portrait faces left, with the blue collar extending to the bottom edge.",
        width: 2048, height: 1448,
      },
      {
        src: "/play/igor/spotify.webp",
        label: "Spotify mockup",
        alt: "Three Spotify screens show the redesigned cover in the library, on the player for I THINK, and above the album track list.",
        width: 2048, height: 1163,
      },
      {
        src: "/play/igor/stickers.webp",
        label: "Stickers",
        alt: "Rows of round pink stickers repeat the painted portrait at a smaller scale.",
        width: 2048, height: 1365,
      },
      {
        src: "/play/igor/pin.webp",
        label: "Campaign pin",
        alt: "The pink front of a pin reads “VOTE 4 IGOR” in black lettering. Its silver pin back sits beside it.",
        width: 2048, height: 1365,
      },
    ],
  },
  {
    slug: "nom-noms",
    title: "Nom Noms",
    hook:
      "I wanted kids to learn about foods from different cultures by cooking with toys they could hold. Ghanaian red stew was the first dish I tried.",
    exploration: "A child would cut a toy tomato and see it split on screen.",
    interaction: {
      title: "Browning the beef",
      steps: [
        "The child would pick up the raw beef toy and put it in the toy pan.",
        "The beef would brown on screen.",
        "Then they’d swap the raw beef toy for the cooked one and add it to the stew.",
      ],
    },
    question:
      "How could play cooking help kids learn about foods from different cultures?",
    medium: "Cooking game with toy ingredients",
    state: "archived",
    whatChanged:
      "I made the toy, modeled the ingredients in Blender, and painted their textures on my iPad. I started a Unity prototype, then moved on to Fresh Greens before I connected the toy to the game.",
    updated: "December 2026",
    tags: ["Game design", "Physical play", "3D modeling"],
    context: "Game concept and original food artwork by Myles Ashitey",
    embedPath: "/play/nom-noms/index.html",
  },
  {
    slug: "sukunas-finger",
    title: "Sukuna's finger",
    hook:
      "A Jujutsu Kaisen fan sculpt, 3D sculpted, printed, and hand-painted. Made for the love of the manga and as an excuse to test how far I could push painting techniques on polylactic acid filament.",
    question:
      "How much surface detail could survive a PLA print and hand-painted finish?",
    medium: "Digital sculpt, PLA, acrylic paint, matte varnish",
    state: "complete",
    whatChanged:
      "A digital model became a printable form, then paint carried the skin, wounds, and color variation.",
    next: "Add the original 3D model once the source file is ready for the web.",
    updated: "July 2026",
    process: [
      "Digital sculpt",
      "fabrication constraints",
      "printed object",
      "painted surface",
    ],
    tags: ["3D Sculpt", "3D Print", "Hand Painted", "Fan Craft", "Jujutsu Kaisen"],
    year: "2024",
    context: "Parsons - xFab",
    images: [
      {
        src: "/play/sukunas-finger/01.jpg",
        alt: "Sukuna's finger sculpt resting in a 3D-printed tray with cotton bedding: burgundy skin with green undertones, painted wounds and lesions, layer lines visible on the tray exterior.",
        label: "Full specimen",
        width: 3024, height: 4032,
      },
      {
        src: "/play/sukunas-finger/02.jpg",
        alt: "Texture detail of the Sukuna's finger sculpt: the painted skin surface, wound finishes, and color variation across the burgundy tones.",
        label: "Surface detail",
        width: 3024, height: 4032,
      },
    ],
    specimen: {
      designation: "Sukuna's Finger: Ryomen Sukuna",
      classification: "Special Grade Cursed Object",
      material: "PLA filament, acrylic paint, matte varnish",
      status: "SEALED",
    },
  },
  {
    slug: "loom",
    title: "Loom",
    hook: "Each answer to “What brings you joy?” seeds five colored threads on a digital loom.",
    exploration:
      "A text hash sets each thread’s position, hue, weight, and opacity. The same answer produces the same five-thread pattern.",
    question: "Can the same short answer always produce the same woven pattern?",
    medium: "p5.js, text hashing, generative drawing",
    state: "testing",
    whatChanged:
      "A static study became a text input where the same answer produces the same five threads.",
    next: "Test whether a shared weave stays readable as more people add responses.",
    updated: "July 2026",
    tags: ["p5.js", "Generative Art", "Interaction"],
    year: "2025",
    context: "Parsons - Narrative & Dynamic Systems",
    embedPath: "/play/loom/index.html",
  },
  {
    slug: "myles-is-stressed",
    title: "MYLES IS STRESSED",
    hook:
      "A p5.js game sketch where 7th Street Burgers, chores, money, reading, and other everyday stressors chase me around in a maze.",
    exploration:
      "I drew the tiles, player, power-up, and stressor states as custom pixel assets, then used a short power-up window to make the pressure briefly reversible.",
    question: "What happens when everyday stress becomes a game mechanic?",
    medium: "p5.js, JavaScript, custom pixel sprites",
    state: "complete",
    whatChanged:
      "A class midterm became a playable maze with custom pixel sprites, timed stressor releases, and a short power-up state.",
    updated: "Fall 2024",
    process: [
      "maze rules",
      "custom pixel sprites",
      "stressor behaviors",
      "playable p5.js sketch",
    ],
    tags: ["p5.js", "Game Design", "Pixel Art", "JavaScript"],
    year: "2024",
    context: "Parsons - Critical Computation",
    embedPath: "/play/myles-is-stressed/index.html",
  },
];
