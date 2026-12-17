import { useId, useRef, useState } from "react";
import styles from "./pulled-over-journey.module.css";

type ExitProps = {
  recording: boolean;
  onExit: () => void;
};

export function PulledOverExit({ recording, onExit }: ExitProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const prompt = useRef<HTMLDialogElement>(null);
  const stay = useRef<HTMLButtonElement>(null);
  const description = useId();

  function requestExit() {
    if (!recording) return onExit();
    prompt.current?.showModal();
    stay.current?.focus({ preventScroll: true });
  }

  function cancelExit() {
    prompt.current?.close();
    setConfirmDiscard(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function finishExit() {
    prompt.current?.close();
    onExit();
  }

  return (
    <>
      <button type="button" ref={trigger} className={styles.exit}
        aria-haspopup={recording ? "dialog" : undefined} onClick={requestExit}>
        <span>Exit</span>
      </button>
      {recording && (
        <dialog ref={prompt} className={styles.exitPrompt}
          aria-label={confirmDiscard ? "Discard this recording?" : "Recording in progress"}
          aria-describedby={description}
          onCancel={event => {
            // Escape closes this prompt only, even in the enlarged review.
            event.stopPropagation();
            event.preventDefault();
            cancelExit();
          }}
          onKeyDown={event => event.stopPropagation()}>
          <strong>{confirmDiscard ? "Discard this recording?" : "Recording in progress"}</strong>
          <p id={description}>
            {confirmDiscard
              ? "Discarding a recording is permanent. Leave this screen?"
              : "Save the recording before leaving, or discard it permanently."}
          </p>
          <small>This demo doesn’t record or save audio.</small>
          <button type="button" className={styles.discard} onClick={() => {
            if (confirmDiscard) return finishExit();
            setConfirmDiscard(true);
            stay.current?.focus({ preventScroll: true });
          }}>Discard &amp; leave</button>
          {!confirmDiscard && <button type="button" onClick={finishExit}>Save &amp; leave</button>}
          <button type="button" ref={stay} onClick={cancelExit}>
            {confirmDiscard ? "Keep recording" : "Stay"}
          </button>
        </dialog>
      )}
    </>
  );
}
