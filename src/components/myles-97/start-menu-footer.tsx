import { useId } from "react";

type StartMenuFooterProps = {
  onTurnOff?: () => void;
  onClose: () => void;
  closeLabel: string;
};

export function StartMenuFooter({ onTurnOff, onClose, closeLabel }: StartMenuFooterProps) {
  const descriptionId = useId();

  return (
    <div className="myles97-start-footer">
      {onTurnOff && (
        <button
          type="button"
          className="myles97-start-power"
          aria-label="Turn Off"
          aria-describedby={descriptionId}
          onClick={onTurnOff}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
            <path fill="var(--power-edge, #352d37)" d="M4 2h15v1h2v2h1v14h-1v2h-2v1H4v-1H2v-2H1V5h1V3h2z" />
            <path fill="var(--power-shade, #792f3e)" d="M4 3h14l3 3v12l-3 3H5l-3-3V5z" />
            <path fill="var(--power-face, #b94039)" d="M5 3h12l2 2v12l-2 2H5l-2-2V5z" />
            <path fill="var(--power-light, #f19a79)" d="M5 3h12v1H5v1H4v12H3V5h1V4h1z" />
            <path fill="var(--power-symbol, #fff6dc)" d="M10 5h2v6h-2z M7 7h2v2H8v1H7v4h1v1h1v1h4v-1h1v-1h1v-4h-1V9h-1V7h2v1h1v1h1v6h-1v1h-1v1h-1v1H8v-1H7v-1H6v-1H5V9h1V8h1z" />
          </svg>
          <span className="myles97-start-power-copy">
            <span>Turn Off</span>
            <small id={descriptionId}>Return to the studio</small>
          </span>
        </button>
      )}
      <button type="button" className="myles97-start-dismiss" onClick={onClose} aria-label={closeLabel}>
        Close
      </button>
    </div>
  );
}
