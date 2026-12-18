import { useEffect } from "react";

// A fragment scrolls both the map's list and the page. Restore the card in its
// own scroll area, keeping the map and the top-of-list controls in view.
export function useReturnedCard(slug: string | null | undefined) {
  useEffect(() => {
    if (!slug) return;
    // The portfolio focuses the new page on its first frame. Move from that
    // landmark to the returned link once the transition has settled.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(restore);
    });
    function restore() {
      const item = document.getElementById("search-result-" + slug);
      const link = item?.querySelector("a");
      if (!item || !link) return;
      const active = document.activeElement;
      if (active && !active.matches("body, main, #main-content") && active !== link) return;
      link.focus({ preventScroll: true });
      if (item === item.parentElement?.firstElementChild) return;
      const list = item.closest(".nv-search-list");
      if (list && list.scrollHeight > list.clientHeight) {
        const offset = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += offset - (list.clientHeight - item.clientHeight) / 2;
      } else {
        item.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
    return () => cancelAnimationFrame(frame);
  }, [slug]);
}
