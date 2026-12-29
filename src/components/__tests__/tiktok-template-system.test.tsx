import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as tiktokComponents from "@/components/tiktok-dsa";
import { TikTokTemplateSystem } from "@/components/tiktok-dsa";
import { TIKTOK_TEMPLATES } from "@/lib/tiktok-data";

describe("TikTokTemplateSystem", () => {
  it("is available to the TikTok preview", () => {
    expect(tiktokComponents).toHaveProperty("TikTokTemplateSystem");
  });

  it("delivers compact raster derivatives while preserving the SVG sources", () => {
    for (const template of TIKTOK_TEMPLATES) {
      expect(template.fullTemplate).toMatch(/\.webp$/);
      expect(template.fullTemplateSource).toMatch(/\.svg$/);

      const rasterPath = resolve(process.cwd(), "public", template.fullTemplate.slice(1));
      const sourcePath = resolve(
        process.cwd(),
        "public",
        template.fullTemplateSource.slice(1),
      );

      expect(existsSync(rasterPath)).toBe(true);
      expect(existsSync(sourcePath)).toBe(true);
      expect(statSync(rasterPath).size).toBeLessThan(statSync(sourcePath).size);
    }
  });

  it("uses responsive Next Image delivery for chooser and selected templates", () => {
    const { container } = render(<TikTokTemplateSystem />);
    const chooserImages = container.querySelectorAll(".tt-template-miniature > img");
    const selectedImage = screen.getByAltText(
      "#LightAcademia static Dynamic Showcase Ad template",
    );

    expect(chooserImages).toHaveLength(3);
    chooserImages.forEach((image) => {
      expect(image).toHaveAttribute("sizes", "6rem");
      expect(image).toHaveAttribute("srcset");
      expect(image.getAttribute("src")).toContain(".webp");
    });
    chooserImages.forEach((image) => {
      expect(image).toHaveAttribute("loading", "lazy");
    });
    expect(selectedImage).toHaveAttribute(
      "sizes",
      "(max-width: 720px) clamp(10rem, 25svh, 17rem), 22.5rem",
    );
    expect(selectedImage).toHaveAttribute("loading", "lazy");
    expect(selectedImage).toHaveAttribute("srcset");
    expect(selectedImage.getAttribute("src")).toContain(".webp");
  });

  it("shows the three original templates and marks the confirmed launch-library result", () => {
    render(<TikTokTemplateSystem />);

    const chooser = screen.getByRole("group", { name: "Choose a template" });
    expect(within(chooser).getAllByRole("button")).toHaveLength(3);
    expect(within(chooser).getByText("#DopamineDressing")).toBeInTheDocument();
    expect(within(chooser).getByText("#e-Boy/#e-Girl")).toBeInTheDocument();
    expect(within(chooser).getByText("#LightAcademia")).toBeInTheDocument();
    expect(within(chooser).getAllByText("Launch library")).toHaveLength(1);
    expect(
      within(
        screen.getByRole("button", {
          name: "View #LightAcademia template, confirmed in the launch library",
        }),
      ).getByText("Launch library"),
    ).toBeInTheDocument();
  });

  it("changes the detailed template when a contact-sheet item is selected", () => {
    render(<TikTokTemplateSystem />);

    const dopamine = screen.getByRole("button", {
      name: "View #DopamineDressing template",
    });
    const academia = screen.getByRole("button", {
      name: "View #LightAcademia template, confirmed in the launch library",
    });

    expect(academia).toHaveAttribute("aria-pressed", "true");
    expect(dopamine).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("figure", { name: "Selected template: #LightAcademia" })).toBeInTheDocument();

    fireEvent.click(dopamine);

    expect(academia).toHaveAttribute("aria-pressed", "false");
    expect(dopamine).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("figure", { name: "Selected template: #DopamineDressing" })).toBeInTheDocument();
  });

  it("swaps sample products without changing the layout and keeps the choice across templates", async () => {
    const { container } = render(<TikTokTemplateSystem />);
    const samples = screen.getByRole("group", { name: "Swap the product" });
    const stage = container.querySelector<HTMLElement>(".tt-template-selected-image")!;
    expect(within(stage).getByAltText("Blue denim shirt")).toBeVisible();
    expect(screen.getByText(/shirt is from my original mockups/)).toBeVisible();

    const slot = stage.querySelector(".tt-product-slot");
    for (const [label, alt] of [["Bag", "Burgundy handbag"], ["Sunglasses", "Black sunglasses"]]) {
      const button = within(samples).getByRole("button", { name: label });
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(within(stage).getByAltText(alt)).toBeVisible();
      expect(slot).toHaveStyle({ left: "10.84%", top: "18.75%", width: "66.94%", height: "42.71%" });
    }

    fireEvent.click(screen.getByRole("button", { name: /View #e-Boy/ }));
    await act(async () => { fireEvent.load(within(stage).getByRole("img", { name: /e-Boy.*static/ })); });
    expect(within(stage).getByAltText("Black sunglasses")).toBeVisible();
    expect(slot).toHaveAttribute("data-frame", "eboy");
    expect(slot).toHaveStyle({ left: "11.11%", top: "13.33%" });
  });

  it("starts with a clear preview and reveals the fixed slot on request", () => {
    const { container } = render(<TikTokTemplateSystem />);
    const guides = screen.getByRole("checkbox", { name: "Show layout guides" });
    expect(guides).not.toBeChecked();
    expect(container.querySelector(".tt-layout-guides")).toBeNull();
    fireEvent.click(guides);
    expect(container.querySelector("[data-template-region='lightacademia-catalog']")).toBeVisible();
    expect(screen.getByText(/canvas and product slot were fixed/)).toBeVisible();
    fireEvent.click(guides);
    expect(container.querySelector(".tt-layout-guides")).toBeNull();
    expect(screen.queryByRole("group", { name: "Inspect template parts" })).toBeNull();
  });

  it.each(["180ms", ".18s"])("plays the artwork handoff for 180ms when CSS supplies %s", async value => {
    const { container } = render(<TikTokTemplateSystem />);
    const stage = container.querySelector<HTMLElement>(".tt-template-selected-image")!;
    stage.style.setProperty("--tt-art-handoff", value);
    const animate = vi.fn();
    stage.animate = animate;
    fireEvent.click(screen.getByRole("button", { name: /View #e-Boy/ }));
    stage.querySelectorAll("img[data-art]").forEach(layer => {
      layer.getAnimations = () => [];
      layer.animate = animate;
    });
    await act(async () => { fireEvent.load(within(stage).getByRole("img", { name: /e-Boy.*static/ })); });
    expect(animate).toHaveBeenCalledWith(expect.any(Array), expect.objectContaining({ duration: 180 }));
  });

  it("keeps the controls still and hands off to the latest loaded artwork", async () => {
    const { container } = render(<TikTokTemplateSystem />);
    const figure = container.querySelector(".tt-template-selected");
    const stage = container.querySelector<HTMLElement>(".tt-template-selected-image")!;
    const first = within(stage).getByRole("img", { name: /LightAcademia/ });
    const choose = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
    expect(stage.querySelectorAll("img[data-art]")).toHaveLength(1);
    await act(async () => { fireEvent.load(first); });

    choose(/View #e-Boy/);
    const skipped = screen.getByRole("img", { name: /e-Boy.*static/ });
    choose(/View #DopamineDressing/);
    const latest = screen.getByRole("img", { name: /DopamineDressing.*static/ });
    fireEvent.click(screen.getByRole("checkbox", { name: "Show layout guides" }));
    const title = screen.getByRole("button", { name: "Title" });
    title.focus();
    expect(first).toHaveAttribute("data-displayed", "true");
    expect(stage).toHaveAttribute("aria-busy", "true");
    fireEvent.load(skipped);
    fireEvent.load(latest);

    await waitFor(() => expect(latest).toHaveAttribute("data-displayed", "true"));
    expect(first).toHaveAttribute("data-displayed", "false");
    expect(title).toHaveFocus();
    expect(stage).toHaveAttribute("aria-busy", "false");
    expect(screen.getByRole("figure", { name: /Selected template: #DopamineDressing/ })).toBe(figure);
    expect(stage.querySelectorAll("img[data-art]")).toHaveLength(2);
  });

  it("offers the selected original artwork if its preview fails", () => {
    const { container } = render(<TikTokTemplateSystem />);
    fireEvent.click(screen.getByRole("button", { name: /View #e-Boy/ }));
    fireEvent.error(screen.getByRole("img", { name: /e-Boy.*static/ }));
    expect(container.querySelector(".tt-template-selected-image")).toHaveAttribute("aria-busy", "false");
    expect(screen.getByRole("link", { name: "Open original artwork" })).toHaveAttribute("href", "/projects/tiktok/system/eboy.svg");
    expect(container.querySelector(".tt-template-region-overlay")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /View #LightAcademia/ }));
    expect(screen.queryByRole("link", { name: "Open original artwork" })).toBeNull();
  });

  it("shows only source-supported regions for each template", () => {
    render(<TikTokTemplateSystem />);

    fireEvent.click(screen.getByRole("button", { name: /View #DopamineDressing/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Show layout guides" }));

    const controls = screen.getByRole("group", {
      name: "Inspect template parts",
    });
    expect(within(controls).getAllByRole("button")).toHaveLength(2);
    expect(
      within(controls).queryByRole("button", { name: "Supporting graphics" }),
    ).not.toBeInTheDocument();
    expect(
      within(controls).queryByRole("button", { name: "TikTok interface" }),
    ).not.toBeInTheDocument();

    const title = within(controls).getByRole("button", { name: "Title" });
    const catalog = within(controls).getByRole("button", {
      name: "Catalog slot",
    });

    expect(catalog).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/product photo goes inside the pink frame/)).toBeVisible();

    fireEvent.click(title);

    expect(title).toHaveAttribute("aria-pressed", "true");
    expect(catalog).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Original title asset")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "View #e-Boy/#e-Girl template" }),
    );

    expect(screen.getByText("Catalog slot")).toBeVisible();
    expect(screen.getByText(/product photo sits under the strip of tape/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Catalog slot" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Title" }),
    ).not.toBeInTheDocument();
  });

  it("uses artifact-specific boxes and asset highlights", () => {
    const { container } = render(<TikTokTemplateSystem />);

    fireEvent.click(screen.getByRole("button", { name: /View #DopamineDressing/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Show layout guides" }));

    const dopamineOverlay = container.querySelector(
      ".tt-template-region-overlay[data-template-region='dopamine-catalog']",
    );
    expect(dopamineOverlay).toHaveStyle({
      left: "12.45%",
      top: "19.18%",
      width: "64.48%",
      height: "41.97%",
    });

    fireEvent.click(
      screen.getByRole("button", { name: "View #e-Boy/#e-Girl template" }),
    );
    const eboyOverlay = container.querySelector(
      ".tt-template-region-overlay[data-template-region='eboy-catalog']",
    );
    expect(eboyOverlay).toHaveStyle({
      left: "11.11%",
      top: "13.33%",
      width: "66.67%",
      height: "48.33%",
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "View #LightAcademia template, confirmed in the launch library",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Title" }));
    const detail = screen.getByRole("button", {
      name: "Expand image: Light Academia editorial title asset",
    });
    expect(within(detail).getByRole("img")).toHaveAttribute(
      "src",
      "/projects/tiktok/system/academia-text-detail.svg",
    );
    expect(
      container.querySelector("[data-template-region='lightacademia-title']"),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Supporting graphics" }),
    );

    expect(
      container.querySelector("[data-template-region='lightacademia-supporting']"),
    ).toBeInTheDocument();
    expect(screen.getByText("Original barcode asset")).toBeInTheDocument();
  });
});
