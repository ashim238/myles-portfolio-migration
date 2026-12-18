import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CaseOpeningMotion } from "@/components/case-opening-motion";
import { LeadMedia } from "@/components/lead-media";

vi.mock("@/lib/use-prefers-reduced-motion", () => ({
  usePrefersReducedMotion: () => true,
}));

describe("Navi opening artwork", () => {
  it("keeps the original poster until loaded and reuses the selected picture even with motion off", () => {
    const { container } = render(
      <LeadMedia cover="/projects/navi/opening-1280.webp" smallCover="/projects/navi/opening-640.webp"
        width={1280} height={861} alt="Navi on a tablet" presentation="story">
        <CaseOpeningMotion variant="navi" />
      </LeadMedia>,
    );
    const image = screen.getByRole("img", { name: "Navi on a tablet" });
    const layer = container.querySelector<HTMLElement>('[data-opening="navi"] > [aria-hidden="true"]')!;
    expect(layer).not.toBeVisible();
    expect(container.querySelector("[data-motion-end]")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();

    for (const width of [640, 1280]) {
      const url = `/projects/navi/opening-${width}.webp`;
      Object.defineProperties(image, {
        currentSrc: { value: url, configurable: true },
        naturalWidth: { value: width, configurable: true },
      });
      fireEvent.load(image);
      expect(layer).toBeVisible();
      expect(layer.style.getPropertyValue("--poster")).toBe(`url("${url}")`);
      expect(layer.children).toHaveLength(4);
      for (const caption of Array.from(layer.children)) {
        expect((caption as HTMLElement).style.clipPath).toMatch(/^polygon\(/);
      }
    }
  });
});
