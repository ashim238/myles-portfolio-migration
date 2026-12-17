import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PulledOverJourney } from "@/components/fresh-greens/pulled-over-journey";

const openLightbox = vi.fn();
vi.mock("@/components/lightbox-provider", () => ({
  useLightbox: () => ({ openLightbox }),
}));

describe("Fresh Greens pulled-over journey", () => {
  afterEach(() => { openLightbox.mockClear(); });

  it("renders every stable journey panel before hydration", () => {
    const markup = renderToStaticMarkup(<PulledOverJourney />);
    const container = document.createElement("div");
    container.innerHTML = markup;
    const controls = container.querySelector(".fg-pulled-tabs");
    const panels = Array.from(
      container.querySelectorAll<HTMLElement>(".fg-pulled-panel"),
    );

    expect(controls).toHaveAttribute("hidden");
    expect(
      container.querySelector("h3.fg-pulled-reconstruction-title"),
    ).toHaveTextContent("Interactive case-study reconstruction");
    expect(markup).toContain(
      "This North Carolina example shows the guidance for “Prefer not to answer”.",
    );
    expect(container.querySelectorAll('[role="tablist"], [role="tab"]')).toHaveLength(0);
    expect(container.querySelectorAll('[role="tabpanel"]')).toHaveLength(0);
    expect(container.querySelectorAll(".fg-pulled-interaction")).toHaveLength(5);
    for (const interaction of container.querySelectorAll(
      ".fg-pulled-interaction",
    )) {
      expect(interaction).toHaveAttribute("hidden");
    }
    expect(panels).toHaveLength(5);
    for (const key of ["toolkit", "question", "reassurance", "contact", "review"]) {
      expect(markup).toContain(`id="fg-pulled-panel-${key}"`);
    }
    expect(panels.map((panel) => panel.id)).toEqual([
      "fg-pulled-panel-toolkit",
      "fg-pulled-panel-question",
      "fg-pulled-panel-reassurance",
      "fg-pulled-panel-contact",
      "fg-pulled-panel-review",
    ]);
    for (const panel of panels) {
      expect(panel).toHaveAttribute("role", "group");
      expect(panel.getAttribute("aria-label")).toBeTruthy();
      expect(panel).not.toHaveAttribute("hidden");
    }
  });

  it("keeps every tab target mounted after progressive enhancement", () => {
    const { container } = render(<PulledOverJourney />);
    const tabs = screen.getAllByRole("tab");
    const panels = screen.getAllByRole("tabpanel", { hidden: true });

    expect(panels).toHaveLength(5);
    for (const tab of tabs) {
      const panelId = tab.getAttribute("aria-controls");
      expect(panelId).toBeTruthy();
      expect(container.querySelector(`#${panelId}`)).not.toBeNull();
    }
    expect(panels.filter((panel) => panel.hasAttribute("hidden"))).toHaveLength(4);
  });

  it("hydrates without recoverable errors or changing stable panel IDs", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<PulledOverJourney />);
    document.body.append(container);
    const idsBefore = Array.from(
      container.querySelectorAll<HTMLElement>(".fg-pulled-panel"),
      (panel) => panel.id,
    );
    const recoverableErrors: unknown[] = [];
    let root: Root | undefined;

    await act(async () => {
      root = hydrateRoot(container, <PulledOverJourney />, {
        onRecoverableError: (error) => recoverableErrors.push(error),
      });
      await Promise.resolve();
    });

    expect(recoverableErrors).toEqual([]);
    expect(
      Array.from(
        container.querySelectorAll<HTMLElement>(".fg-pulled-panel"),
        (panel) => panel.id,
      ),
    ).toEqual(idsBefore);
    expect(container.querySelector(".fg-pulled-journey")).toHaveAttribute(
      "data-enhanced",
      "true",
    );
    expect(container.querySelector(".fg-pulled-tabs")).not.toHaveAttribute(
      "hidden",
    );
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(5);
    expect(container.querySelectorAll('[role="tabpanel"]')).toHaveLength(5);
    expect(
      Array.from(container.querySelectorAll('[role="tabpanel"]')).filter(
        (panel) => panel.hasAttribute("hidden"),
      ),
    ).toHaveLength(4);

    await act(async () => root?.unmount());
    container.remove();
  });

  it("moves from the toolkit to the trusted-contact state", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);

    expect(screen.getByRole("tab", { name: /Toolkit/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByText("The toolkit starts with ‘What’s going on?’"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Contact/i }));

    expect(screen.getByRole("tab", { name: /Contact/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByText("Call, text, or review the guidance."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("The lock beside the timer means the app asks you to save or discard the recording before you leave."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: /no message or location has been sent.*John Appleseed/i,
      }),
    ).toBeInTheDocument();
  });

  it("supports arrow-key movement through the sequence", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);

    const toolkit = screen.getByRole("tab", { name: /Toolkit/i });
    toolkit.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: /Question/i })).toHaveFocus();
    expect(
      screen.getByText(
        "Your answer changes the guidance.",
      ),
    ).toBeInTheDocument();
  });

  it("walks a visitor through the representative path after an equal-weight answer", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);

    expect(
      screen.getByRole("group", { name: "Toolkit controls" }),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("tab", { name: /Question/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const yes = screen.getByRole("button", { name: "Yes" });
    expect(yes.closest(".fg-phone-screen")).toBeInTheDocument();
    expect(yes.parentElement?.closest("button")).toBeNull();
    await user.click(yes);
    expect(openLightbox).not.toHaveBeenCalled();

    const guidanceTab = screen.getByRole("tab", { name: "Guidance" });
    expect(guidanceTab).toHaveAttribute("aria-selected", "true");
    expect(guidanceTab).toHaveFocus();
    expect(screen.getByRole("img", { name: /Four points/i })).toHaveAttribute(
      "src", "/projects/fresh-greens/v2/pulled-over-guidance-nc.png",
    );

    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByRole("tab", { name: /Contact/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByText(
        "This demo can’t call, text, or share your location.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an example on direct access without answering for the visitor", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    await user.click(screen.getByRole("tab", { name: "Guidance" }));
    expect(screen.getByText("Example answer · Prefer not to answer")).toBeVisible();
    expect(screen.getByRole("img", { name: /four points/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Change answer" }));
    expect(screen.getByRole("button", { name: "Yes" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "No" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Prefer not to answer" })).not.toHaveAttribute("aria-current");
  });

  it.each([
    ["Yes", /covers any weapon/],
    ["No", /less to read during a stop/],
    ["Prefer not to answer", /weren’t sure what to say/],
  ] as const)("explains %s before the phone and its Continue control", async (answer, reason) => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    await user.click(screen.getByRole("button", { name: "Pulled-over" }));
    await user.click(screen.getByRole("button", { name: answer }));

    const explanation = screen.getByText(reason);
    const phone = screen.getByRole("tabpanel", { name: "Guidance" }).querySelector(".fg-pulled-phone");
    expect(explanation).toBeVisible();
    expect(phone).toBeInTheDocument();
    expect(explanation.compareDocumentPosition(phone!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continue to contact" })).toHaveAccessibleDescription(reason);
  });

  it("keeps the extra point when the driver declines to answer and removes it only for No", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    await user.click(screen.getByRole("tab", { name: "Question" }));
    await user.click(screen.getByRole("button", { name: "Prefer not to answer" }));
    expect(screen.getByRole("img", { name: /Prefer not to answer.*Four points/i })).toBeVisible();
    expect(screen.getByRole("img", { name: /Four points/i })).toHaveAttribute(
      "src", "/projects/fresh-greens/v2/pulled-over-guidance-nc.png",
    );

    await user.click(screen.getByRole("button", { name: "Change answer" }));
    expect(screen.getByRole("button", { name: "Prefer not to answer" })).toHaveAttribute("aria-current", "true");
    await user.click(screen.getByRole("button", { name: "No" }));
    expect(screen.getByText("Answer · No")).toBeVisible();
    expect(screen.queryByText(/weren’t sure what to say/)).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /“No”. Three points/i })).toBeVisible();
    expect(screen.getByRole("img", { name: /Three points/i })).toHaveAttribute(
      "src", "/projects/fresh-greens/v2/pulled-over-guidance.png",
    );
  });

  it.each(["Yes", "Prefer not to answer", "No"])("shows all five illustrated review pages for %s", async (answer) => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    await user.click(screen.getByRole("button", { name: "Pulled-over" }));
    await user.click(screen.getByRole("button", { name: answer }));
    await user.click(screen.getByRole("button", { name: "Continue to contact" }));
    await user.click(screen.getByRole("button", { name: "Review guidance" }));

    expect(screen.getByRole("tab", { name: "Review" })).toHaveFocus();
    const previous = screen.getByRole("button", { name: "Previous review page" });
    const next = screen.getByRole("button", { name: "Next review page" });
    expect(previous).toHaveAttribute("aria-disabled", "true");
    await user.click(previous);
    const images = ["officer", "stopped", "provide", answer === "No" ? "say" : "say-nc", "know"];
    for (const [index, image] of images.entries()) {
      if (index) await user.click(next);
      expect(screen.getByRole("status")).toHaveTextContent(`${index + 1} of 5`);
      expect(screen.getByRole("img")).toHaveAttribute("src", `/projects/fresh-greens/v2/pulled-over-${image}.png`);
      const scroll = screen.queryByRole("region", { name: /Scroll through/ });
      if (["stopped", "say-nc", "know"].includes(image)) {
        expect(scroll).toHaveAttribute("tabindex", "0");
        expect(scroll?.querySelector("img[src*='scrolled']")).toHaveAttribute(
          "src", `/projects/fresh-greens/v2/pulled-over-${image}-scrolled.png`,
        );
      } else {
        expect(scroll).toBeNull();
      }
      const script = screen.queryByText(/Officer, I have a valid concealed carry permit/);
      if (image === "say-nc") {
        expect(script).toBeVisible();
        expect(script?.previousElementSibling).toHaveTextContent("Example for a North Carolina permit holder");
      } else {
        expect(script).toBeNull();
      }
    }
    expect(next).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    expect(screen.getByText("Know your rights")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Previous page on phone" }));
    expect(screen.getByText("What you can say")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Back to contact" }));
    expect(screen.getByRole("tab", { name: "Contact" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Review" }));
    expect(screen.getByRole("status")).toHaveTextContent("4 of 5");
    expect(screen.getByText("What you can say")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByRole("tab", { name: "Toolkit" })).toHaveFocus();
  });

  it("resumes the same page through Contact and preserves it when the answer stays the same", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    const tap = (name: string) => user.click(screen.getByRole("button", { name }));
    await tap("Pulled-over");
    await tap("Yes");
    await tap("Continue to contact");
    await tap("Review guidance");
    const next = screen.getByRole("button", { name: "Next review page" });
    for (let i = 0; i < 3; i++) await user.click(next);
    await tap("Back to contact");
    await tap("Review guidance");
    expect(screen.getByRole("status")).toHaveTextContent("4 of 5");
    expect(screen.getByText("What you can say")).toBeVisible();

    await tap("Back to contact");
    await tap("Back");
    await tap("Change answer");
    await tap("Yes");
    await tap("Continue");
    await tap("Review");
    expect(screen.getByRole("status")).toHaveTextContent("4 of 5");
    await tap("Restart");
    await tap("Pulled-over");
    await tap("Yes");
    await tap("Continue");
    await tap("Review");
    expect(screen.getByRole("status")).toHaveTextContent("1 of 5");
  });

  it("returns to page one and replaces the script after a different answer", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    await user.click(screen.getByRole("tab", { name: "Review" }));
    const nextPage = () => user.click(screen.getByRole("button", { name: "Next page on phone" }));
    for (let index = 0; index < 3; index++) await nextPage();
    expect(screen.getByText(/Officer, I have a valid/)).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Question" }));
    await user.click(screen.getByRole("button", { name: "No" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Review" }));
    expect(screen.getByText("Officer or trooper?")).toBeVisible();
    for (let index = 0; index < 3; index++) await nextPage();
    expect(screen.queryByText(/Officer, I have a valid/)).toBeNull();
    expect(screen.getByText(/skips the firearm guidance/)).toBeVisible();
    expect(screen.getByRole("tabpanel").querySelector('[src*="say-nc"]')).toBeNull();
  });

  it("restarts at Toolkit and clears a selected answer", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);

    await user.click(screen.getByRole("tab", { name: /Question/i }));
    await user.click(screen.getByRole("button", { name: "Prefer not to answer" }));
    await user.click(screen.getByRole("tab", { name: /Contact/i }));
    await user.click(screen.getByRole("button", { name: "Restart" }));

    expect(screen.getByRole("tab", { name: /Toolkit/i })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Pulled-over" }));
    expect(screen.getByRole("button", { name: "Prefer not to answer" })).not.toHaveAttribute("aria-current");
  });

  it("exits the question without showing a recording prompt", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    expect(screen.queryByRole("button", { name: "Exit" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Pulled-over" }));
    const exit = screen.getByRole("button", { name: "Exit" });
    expect(exit).not.toHaveAttribute("aria-haspopup");
    await user.click(exit);
    expect(screen.getByRole("tab", { name: "Toolkit" })).toHaveFocus();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it.each(["Guidance", "Contact", "Review"])("protects the simulated recording on exit from %s", async step => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    const tap = (name: string) => user.click(screen.getByRole("button", { name }));
    await tap("Pulled-over");
    await tap("No");
    await user.click(screen.getByRole("tab", { name: step }));
    if (step === "Review") await tap("Next review page");

    // jsdom doesn't implement the browser's dialog methods.
    async function requestExit() {
      const dialog = screen.getByRole("tabpanel").querySelector<HTMLDialogElement>("dialog:not([open])")!;
      dialog.showModal = () => { dialog.open = true; };
      dialog.close = () => { dialog.open = false; };
      await tap("Exit");
    }

    await requestExit();
    expect(screen.getByRole("dialog", { name: "Recording in progress" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Stay" })).toHaveFocus();
    await tap("Stay");
    expect(screen.getByRole("button", { name: "Exit" })).toHaveFocus();
    await requestExit();
    await tap("Discard & leave");
    expect(screen.getByRole("dialog", { name: "Discard this recording?" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Keep recording" })).toHaveFocus();
    await tap("Keep recording");
    expect(screen.getByRole("tab", { name: step })).toHaveAttribute("aria-selected", "true");
    if (step === "Review") {
      expect(screen.getByRole("status")).toHaveTextContent("2 of 5");
      await tap("Back to contact");
      await tap("Review guidance");
      expect(screen.getByRole("status")).toHaveTextContent("2 of 5");
    }

    await requestExit();
    if (step === "Contact") {
      await tap("Discard & leave");
      await tap("Discard & leave");
    } else {
      await tap("Save & leave");
    }
    expect(screen.getByRole("tab", { name: "Toolkit" })).toHaveFocus();
    await tap("Pulled-over");
    expect(screen.getByRole("button", { name: "No" })).not.toHaveAttribute("aria-current");
    await tap("No");
    await tap("Continue to contact");
    await tap("Review guidance");
    expect(screen.getByRole("status")).toHaveTextContent("1 of 5");
  });

  it("follows the phone controls by keyboard and reserves zoom for the enlarge button", async () => {
    const user = userEvent.setup();
    render(<PulledOverJourney />);
    screen.getByRole("tab", { name: "Toolkit" }).focus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Pulled-over" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("tab", { name: "Question" })).toHaveFocus();
    for (const name of ["Yes", "No", "Prefer not to answer"]) {
      await user.tab();
      expect(screen.getByRole("button", { name })).toHaveFocus();
    }
    await user.keyboard(" ");
    expect(screen.getByText("Answer · Prefer not to answer")).toBeVisible();
    await user.tab();
    expect(screen.getByRole("button", { name: "Continue to contact" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.tab();
    expect(screen.getByRole("button", { name: "Review guidance" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("tab", { name: "Review" })).toHaveFocus();
    expect(screen.getByText("Officer or trooper?")).toBeVisible();
    await user.tab();
    expect(screen.getByRole("button", { name: "Previous review page" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    const scroll = screen.getByRole("region", { name: /Scroll through After/ });
    scroll.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Next review page" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/Officer, I have a valid concealed carry permit/)).toBeVisible();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("What to provide")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Back to contact" }));
    expect(screen.getByRole("tab", { name: "Contact" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: "Change answer" }));
    expect(openLightbox).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Enlarge Question screenshot" }));
    expect(openLightbox).toHaveBeenCalledWith(
      expect.stringContaining("pulled-over-armed-organic.png"),
      expect.stringContaining("Are you armed?"),
      1290, 2796, expect.objectContaining({ unoptimized: true }),
    );
    expect(screen.getByRole("tab", { name: "Question" })).toHaveAttribute("aria-selected", "true");
  });
});
