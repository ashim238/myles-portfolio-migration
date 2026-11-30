import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Myles97Shell } from "@/components/myles-97/myles-97-shell";
import { POCKET_97_QUERY } from "@/lib/myles-97/viewport";
import { LOCAL_WORKSTATION_KEY } from "@/lib/myles-97/persistence";
import type { ProgramDefinition } from "@/lib/myles-97/programs";

/* eslint-disable @next/next/no-img-element */

vi.mock("next/image", () => ({
  default: ({
    alt = "",
    priority,
    preload,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    priority?: boolean;
    preload?: boolean;
  }) => {
    void priority;
    return (
      <img
        {...props}
        alt={alt}
        data-preload={String(Boolean(preload))}
      />
    );
  },
}));

const programs: ProgramDefinition[] = [
  {
    id: "fresh-greens",
    appName: "Fresh Greens.exe",
    applicationType: "Route-planning software",
    primaryEvidence: "built",
    title: "Fresh Greens",
    summary: "A route-planning product for finding fresh food.",
    href: "/work/fresh-greens",
    coverImage: "/projects/fresh-greens/cover.png",
  },
  {
    id: "understandingfafsa",
    appName: "FAFSA Mail.app",
    applicationType: "Modular mail composer",
    primaryEvidence: "observed",
    title: "UnderstandingFAFSA",
    summary: "A modular system for financial-aid communication.",
    href: "/work/understandingfafsa",
    coverImage: "/projects/understandingfafsa/cover.png",
  },
  {
    id: "navi",
    appName: "Navi Places.exe",
    applicationType: "Place-discovery application",
    primaryEvidence: "built",
    title: "Navi",
    summary: "A place-discovery and booking experience.",
    href: "/work/navi",
    coverImage: "/projects/navi/cover.png",
  },
  {
    id: "tiktok",
    appName: "TikTok Catalog.studio",
    applicationType: "Catalog-template studio",
    primaryEvidence: "shipped",
    title: "TikTok DSA",
    summary: "A shipped catalog-template direction.",
    href: "/work/tiktok",
    coverImage: "/projects/tiktok/cover.png",
  },
];

const looseParts = [
  {
    slug: "loom",
    title: "Loom",
    medium: "p5.js",
    state: "testing" as const,
  },
];

describe("Myles98 product shell", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem(
      LOCAL_WORKSTATION_KEY,
      JSON.stringify({ version: 1, bootCompleted: true }),
    );
  });

  it("renders the approved first impression with Projects focused beside Welcome", () => {
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    expect(screen.getByRole("heading", { name: "Myles Ashitey" })).toBeInTheDocument();
    expect(
      screen.getByText("Design, code, and everything in between."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Previously TikTok and UMG. Latest project: Fresh Greens."),
    ).toBeInTheDocument();

    expect(screen.getByRole("region", { name: "Welcome to Myles 98" })).toHaveAttribute(
      "data-focused",
      "false",
    );
    expect(screen.getByRole("region", { name: "Projects" })).toHaveAttribute(
      "data-focused",
      "true",
    );
    expect(within(screen.getByRole("radiogroup", { name: "Project to preview" })).getAllByRole("radio")).toHaveLength(4);
  });

  it("opens Pocket directly and restores Start after a deliberate visit to the still desk", async () => {
    localStorage.clear();
    const defaults = window.matchMedia("screen");
    vi.stubGlobal("matchMedia", (media: string) => ({
      ...defaults, media, matches: media === POCKET_97_QUERY,
    }));
    try {
      const user = userEvent.setup();
      const { container } = render(<Myles97Shell programs={programs} looseParts={looseParts} />);
      const start = await screen.findByRole("button", { name: "Start" });
      await waitFor(() => expect(JSON.parse(localStorage.getItem(LOCAL_WORKSTATION_KEY) ?? "{}").bootCompleted).toBe(true));
      expect(container.querySelector(".desk-view")).toBeNull();

      await user.click(start);
      await user.click(screen.getByRole("button", { name: "Turn Off" }));
      expect(container.querySelector(".desk-view")).toHaveAttribute("data-direction", "still");
      await user.click(screen.getByRole("button", { name: "Turn On" }));
      await waitFor(() => expect(start).toHaveFocus());
      expect(container.querySelector(".desk-view")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("plays a fresh document entrance for a returning visitor and focuses Start after Skip", async () => {
    document.documentElement.dataset.m97ColdBoot = "pending";
    const { container } = render(<Myles97Shell programs={programs} looseParts={looseParts} />);
    const skip = await screen.findByRole("button", { name: /Skip boot/ });
    expect(skip).toHaveFocus();
    fireEvent.keyDown(skip, { key: "Escape" });

    await waitFor(() => expect(container.querySelector('button[aria-controls="myles97-start-menu"]')).toHaveFocus());
  });

  it("renders one source-based thumbnail for every project", () => {
    const { container } = render(
      <Myles97Shell programs={programs} looseParts={looseParts} />,
    );

    fireEvent.click(within(container).getByRole("radio", { name: "Thumbnails" }));
    expect(
      Array.from(container.querySelectorAll(".product-thumbnail"), (thumbnail) =>
        thumbnail.getAttribute("data-project"),
      ),
    ).toEqual(programs.map((program) => program.id));
  });

  it("focuses the case-study link when entering Projects from Welcome", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);
    const welcome = screen.getByRole("region", { name: "Welcome to Myles 98" });
    await user.click(within(welcome).getByRole("button", { name: "Browse projects" }));
    const selectedWork = screen.getByRole("region", { name: "Projects" });
    const study = within(selectedWork).getByRole("link", { name: "Read Fresh Greens case study" });
    expect(selectedWork).toHaveAttribute("data-focused", "true");
    expect(study).toHaveAttribute("href", "/work/fresh-greens");
    expect(study).toHaveFocus();
    expect(within(selectedWork).queryByRole("button", {name: /explore.*preview/i})).toBeNull();
  });

  it("returns to the same desktop after powering off and skipping the boot", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);
    const start = screen.getByRole("button", { name: "Start" });
    const projects = screen.getByRole("region", { name: "Projects" });
    await user.click(start);
    await user.click(screen.getByRole("button", { name: "Turn Off" }));
    const power = screen.getByRole("button", { name: "Turn On" });
    expect(power).toHaveFocus();
    expect(projects.closest("[inert]")).not.toBeNull();
    await user.click(power);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(start).toHaveFocus());
    expect(screen.getByRole("region", { name: "Projects" })).toBe(projects);
  });

  it("opens Start, exposes program actions, and closes the transient menu with Escape", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const startButton = screen.getByRole("button", { name: "Start" });
    const desktopStage = screen.getByRole("navigation", {
      name: "Desktop shortcuts",
    }).parentElement;
    const taskbar = screen.getByRole("navigation", { name: "Open programs" });

    expect(startButton).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(startButton);
    const startMenu = screen.getByRole("dialog", { name: "Start" });
    const firstAction = within(startMenu).getByRole("button", { name: "Projects" });
    const startMenuMasters = Array.from(
      startMenu.querySelectorAll<SVGImageElement>(
        "image[data-m98-icon-master]",
      ),
    );

    expect(startMenuMasters).toHaveLength(9);
    expect(
      startMenuMasters.map((master) => master.getAttribute("href")),
    ).toEqual([
      "/myles98-sprites/selected-work/selected-work-24.svg",
      "/myles98-sprites/about-myles/about-myles-24.svg",
      "/myles98-sprites/loose-parts/loose-parts-24.svg",
      "/myles98-sprites/resume/resume-24.svg",
      "/myles98-sprites/now-playing/now-playing-24.svg",
      "/myles98-sprites/email/email-24.svg",
      "/myles98-sprites/display-properties/display-properties-24.svg",
      "/myles98-sprites/paintbrush/paintbrush-24.svg",
      "/myles98-sprites/reset-desktop/reset-desktop-24.svg",
    ]);
    for (const master of startMenuMasters) {
      expect(master).toHaveAttribute("data-m98-icon-master-grid", "24");
      expect(master).toHaveAttribute("width", "24");
      expect(master).toHaveAttribute("height", "24");
      expect(master).not.toHaveAttribute("transform");
    }

    expect(firstAction).toHaveFocus();
    expect(startMenu).toHaveAttribute("aria-modal", "true");
    expect(startMenu).toHaveStyle({ transformOrigin: "bottom left" });
    expect(desktopStage).toHaveAttribute("inert");
    expect(taskbar).toHaveAttribute("inert");
    expect(within(startMenu).getByRole("button", { name: "About Myles" })).toBeInTheDocument();
    expect(within(startMenu).getByRole("button", { name: "Loose Parts" })).toBeInTheDocument();
    expect(within(startMenu).getByRole("button", { name: "Résumé" })).toBeInTheDocument();
    expect(within(startMenu).getByRole("button", { name: "Now Playing" })).toBeInTheDocument();
    expect(within(startMenu).getByRole("link", { name: "E-mail" })).toHaveAttribute(
      "href",
      "mailto:mylesashitey@gmail.com",
    );
    expect(within(startMenu).getByText("Display Properties")).toBeInTheDocument();
    expect(within(startMenu).getByText("Reset Desktop…")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Start" })).toBeNull();
    expect(desktopStage).not.toHaveAttribute("inert");
    expect(taskbar).not.toHaveAttribute("inert");
    await waitFor(() => expect(startButton).toHaveFocus());
    expect(screen.getByRole("region", { name: "Welcome to Myles 98" })).toBeInTheDocument();
  });

  it("launches Now Playing from Start without adding it to the initial desktop", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ liveTrack: null }), {
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    expect(screen.queryByRole("region", { name: "Now Playing" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Start" }));
    await user.click(
      within(screen.getByRole("dialog", { name: "Start" })).getByRole("button", {
        name: "Now Playing",
      }),
    );

    const window = screen.getByRole("region", { name: "Now Playing" });
    expect(window).toHaveAttribute("data-focused", "true");
    expect(window).toHaveStyle({ height: "640px" });
    expect(
      within(window).getByRole("heading", { name: "What's been on repeat." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Now Playing", pressed: true }),
    ).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("closes Start with the pointer and restores focus after releasing the desktop", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const startButton = screen.getByRole("button", { name: "Start" });
    const desktopStage = screen.getByRole("navigation", {
      name: "Desktop shortcuts",
    }).parentElement;
    const taskbar = screen.getByRole("navigation", { name: "Open programs" });

    await user.click(startButton);
    await user.click(
      within(screen.getByRole("dialog", { name: "Start" })).getByRole("button", {
        name: "Close Start",
      }),
    );

    expect(screen.queryByRole("dialog", { name: "Start" })).toBeNull();
    expect(desktopStage).not.toHaveAttribute("inert");
    expect(taskbar).not.toHaveAttribute("inert");
    await waitFor(() => expect(startButton).toHaveFocus());
  });

  it("dismisses Start from an outside pointer press and restores its opener", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const startButton = screen.getByRole("button", { name: "Start" });
    const desktopStage = screen.getByRole("navigation", {
      name: "Desktop shortcuts",
    }).parentElement!;

    await user.click(startButton);
    expect(screen.getByRole("dialog", { name: "Start" })).toBeInTheDocument();

    fireEvent.pointerDown(desktopStage);

    expect(screen.queryByRole("dialog", { name: "Start" })).toBeNull();
    await waitFor(() => expect(startButton).toHaveFocus());
  });

  it("keeps the Start button as a close toggle", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const startButton = screen.getByRole("button", { name: "Start" });

    await user.click(startButton);
    expect(screen.getByRole("dialog", { name: "Start" })).toBeInTheDocument();

    await user.click(startButton);

    expect(screen.queryByRole("dialog", { name: "Start" })).toBeNull();
    await waitFor(() => expect(startButton).toHaveFocus());
  });

  it("contains Start focus and sends program choices into the launched window", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    await user.click(screen.getByRole("button", { name: "Start" }));
    const startMenu = screen.getByRole("dialog", { name: "Start" });
    const firstAction = within(startMenu).getByRole("button", { name: "Projects" });
    const lastAction = within(startMenu).getByRole("button", { name: "Close Start" });

    expect(firstAction).toHaveFocus();
    await user.tab({ shift: true });
    expect(lastAction).toHaveFocus();
    await user.tab();
    expect(firstAction).toHaveFocus();

    await user.click(within(startMenu).getByRole("button", { name: "About Myles" }));
    await waitFor(() => {
      expect(
        screen.getByLabelText(/Move About Myles/),
      ).toHaveFocus();
    });
    expect(screen.getByRole("button", { name: "Start" })).not.toHaveFocus();
  });

  it("keeps the project picker reachable while tabbing between windows", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);
    const browse = screen.getByRole("button", { name: "Browse projects" });
    await act(async () => browse.focus());
    const files = screen.getByRole("radiogroup", { name: "Project to preview" });
    const option = within(files).getByRole("radio", { name: "Fresh Greens" });
    for (let step = 0; step < 14 && document.activeElement !== option; step++) {
      await user.tab();
    }
    expect(option).toHaveFocus();
    await user.click(browse);
    await waitFor(() => expect(screen.getByRole("link", { name: "Read Fresh Greens case study" })).toHaveFocus());
  });

  it("raises windows on keyboard entry and focuses the result of taskbar and close actions", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const welcome = screen.getByRole("region", { name: "Welcome to Myles 98" });
    fireEvent.focus(within(welcome).getByRole("button", { name: "Browse projects" }));
    await waitFor(() => expect(welcome).toHaveAttribute("data-focused", "true"));

    await user.click(
      within(screen.getByRole("navigation", { name: "Open programs" })).getByRole(
        "button",
        { name: "Projects" },
      ),
    );
    await waitFor(() => {
      expect(
        screen.getByLabelText(/Move Projects/),
      ).toHaveFocus();
    });

    await user.click(
      within(screen.getByRole("region", { name: "Projects" })).getByRole(
        "button",
        { name: "Close Projects" },
      ),
    );
    await waitFor(() => {
      expect(
        within(welcome).getByLabelText(/Move Welcome to Myles 98/),
      ).toHaveFocus();
    });
  });

  it("hands arrow-key movement to the window selected by its title bar", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const selectedWork = screen.getByRole("region", { name: "Projects" });
    const welcome = screen.getByRole("region", { name: "Welcome to Myles 98" });
    const selectedMove = within(selectedWork).getByLabelText(/Move Projects/);
    const welcomeMove = within(welcome).getByLabelText(/Move Welcome to Myles 98/);
    const selectedLeft = selectedWork.style.left;
    const welcomeLeft = Number.parseInt(welcome.style.left, 10);

    selectedMove.focus();
    expect(selectedMove).toHaveFocus();

    fireEvent.pointerDown(welcome.querySelector(".myles97-titlebar")!);
    await waitFor(() => expect(welcome).toHaveAttribute("data-focused", "true"));
    expect(welcomeMove).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(welcome.style.left).toBe(`${welcomeLeft + 16}px`);
    });
    expect(selectedWork.style.left).toBe(selectedLeft);
  });

  it("keeps intentional control focus in the raised window without moving the old one", async () => {
    const user = userEvent.setup();
    render(<Myles97Shell programs={programs} looseParts={looseParts} />);

    const selectedWork = screen.getByRole("region", { name: "Projects" });
    const welcome = screen.getByRole("region", { name: "Welcome to Myles 98" });
    const selectedMove = within(selectedWork).getByLabelText(/Move Projects/);
    const welcomeAction = within(welcome).getByRole("button", {
      name: "Browse projects",
    });
    const selectedLeft = selectedWork.style.left;
    const welcomeLeft = welcome.style.left;

    selectedMove.focus();
    expect(selectedMove).toHaveFocus();

    act(() => welcomeAction.focus());
    await waitFor(() => expect(welcome).toHaveAttribute("data-focused", "true"));
    expect(welcomeAction).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(selectedWork.style.left).toBe(selectedLeft);
    expect(welcome.style.left).toBe(welcomeLeft);
  });
});
