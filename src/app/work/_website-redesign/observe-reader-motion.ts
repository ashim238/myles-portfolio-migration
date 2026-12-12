// ReaderShell resolves the operating system and workstation motion preferences together.
export function observeReaderMotion(node: HTMLElement, onChange: (fullMotion: boolean) => void) {
  const reader = node.closest<HTMLElement>(".reader-mode");
  const sync = () => onChange(reader?.dataset.readerMotion === "full");
  sync();
  if (!reader) return () => {};
  const observer = new MutationObserver(sync);
  observer.observe(reader, { attributes: true, attributeFilter: ["data-reader-motion"] });
  return () => observer.disconnect();
}
