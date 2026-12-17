"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useLightbox } from "@/components/lightbox-provider";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { PhoneFrame } from "@/components/fresh-greens";
import { PulledOverReview } from "./pulled-over-review";
import { PulledOverExit } from "./pulled-over-exit";
import styles from "./pulled-over-journey.module.css";

const STEPS = [
  {
    key: "toolkit",
    label: "Toolkit",
    image: "safety-toolkit",
    decision: "The toolkit starts with ‘What’s going on?’",
    detail: "I put all four options behind the shield so drivers have one place to look for help.",
    alt: "The Fresh Greens safety toolkit asking What's going on? above Pulled-over, Roadside assistance, Unfamiliar area, and Share location options.",
  },
  {
    key: "question",
    label: "Question",
    image: "pulled-over-armed-organic",
    decision: "Your answer changes the guidance.",
    detail: "I gave all three answers equal weight. Try one on the phone.",
    alt: "The pulled-over flow asking Are you armed? in regular weight with Yes, No, and Prefer not to answer options.",
  },
  {
    key: "reassurance",
    label: "Guidance",
    image: "pulled-over-guidance",
    decision: "Three points to read or hear.",
    detail: "I left out the firearm guidance so there’s less to read during a stop.",
    alt: "Guidance for “No”. Three points, a Read aloud option, a recording timer and Continue.",
  },
  {
    key: "contact",
    label: "Contact",
    image: "pulled-over-contact",
    decision: "Call, text, or review the guidance.",
    detail: "The lock beside the timer means the app asks you to save or discard the recording before you leave.",
    alt: "The pulled-over contact screen showing a live recording timer, the message You're not alone, a note that no message or location has been sent, and Call and Text actions for trusted contact John Appleseed.",
  },
  { key: "review", label: "Review" },
] as const;

const ANSWERS = ["Yes", "No", "Prefer not to answer"] as const;

const SAMPLE_ANSWER = "Prefer not to answer";
const CAPTURES = "/projects/fresh-greens/v2";

function screenFor(step: Exclude<(typeof STEPS)[number], { key: "review" }>, answer: (typeof ANSWERS)[number]) {
  if (answer === "No") return step;

  if (step.key === "reassurance") {
    return {
      ...step,
      image: "pulled-over-guidance-nc",
      decision: "One more point about firearms.",
      detail: answer === "Prefer not to answer"
        ? "I kept the firearm guidance in case drivers weren’t sure what to say."
        : "“Yes” covers any weapon, so the firearm guidance might apply.",
      alt: `North Carolina example for “${answer}”. Four points. The second covers keeping hands visible and telling the officer about the firearm and its location.`,
    };
  }
  return step;
}

const subscribeToHydration = () => () => {};

export function PulledOverJourney() {
  const { openLightbox } = useLightbox();
  const [activeIndex, setActiveIndex] = useState(0);
  const [answer, setAnswer] = useState<(typeof ANSWERS)[number] | null>(null);
  // Review unmounts when the driver goes back to Contact. Keep the page
  // with the current stop so a round trip doesn't lose their place.
  const [reviewIndex, setReviewIndex] = useState(0);
  const example = answer ?? SAMPLE_ANSWER;
  const tabsRef = useRef<HTMLDivElement>(null);
  const enhanced = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  function selectStep(nextIndex: number) {
    const normalized = (nextIndex + STEPS.length) % STEPS.length;
    const tabs = tabsRef.current;
    // Keep the active step below the sticky chapter menu, even after a
    // visitor reaches a control at the bottom of a long phone screen.
    if (tabs) {
      const top = tabs.getBoundingClientRect().top;
      const offset = parseFloat(getComputedStyle(tabs).scrollMarginTop) || 0;
      const stacked = window.matchMedia?.("(max-width: 720px)")?.matches;
      if (top < offset - 1 || top > (stacked ? offset + 1 : window.innerHeight / 3)) {
        tabs.scrollIntoView?.({ block: "start", behavior: "instant" });
      }
      tabs.querySelectorAll<HTMLButtonElement>("[role='tab']")[normalized]?.focus({ preventScroll: true });
    }
    setActiveIndex(normalized);
  }

  function resetJourney(step: 0 | 1) {
    setAnswer(null);
    setReviewIndex(0);
    selectStep(step);
  }

  return (
    <div
      id="fg-safety-reconstruction"
      className="fg-pulled-journey project-proof-target"
      tabIndex={-1}
      aria-label="The pulled-over safety sequence"
      data-enhanced={enhanced ? "true" : undefined}
    >
      <div className="fg-pulled-reconstruction">
        <h3 className="fg-pulled-reconstruction-title">
          Interactive case-study reconstruction
        </h3>
        <p className="fg-pulled-reconstruction-note">
          {enhanced
            ? "Tap Pulled-over to start. The firearm example shows a North Carolina permit holder carrying a concealed handgun. This demo doesn’t record audio."
            : "This North Carolina example shows the guidance for “Prefer not to answer”."}
        </p>
      </div>
      <div
        className={`fg-pulled-tabs ${styles.tabs}`}
        role={enhanced ? "tablist" : undefined}
        aria-label="Pulled-over sequence"
        hidden={!enhanced}
        ref={tabsRef}
      >
        {STEPS.map((item, index) => {
          const selected = index === activeIndex;
          return (
            <button
              type="button"
              role={enhanced ? "tab" : undefined}
              id={`fg-pulled-tab-${item.key}`}
              aria-controls={
                enhanced ? `fg-pulled-panel-${item.key}` : undefined
              }
              aria-selected={enhanced ? selected : undefined}
              tabIndex={enhanced && selected ? 0 : -1}
              className="fg-pulled-tab reader-control"
              key={item.key}
              onClick={() => selectStep(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  event.preventDefault();
                  selectStep(activeIndex + 1);
                }
                if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  event.preventDefault();
                  selectStep(activeIndex - 1);
                }
              }}
            >
              <span className="fg-pulled-tab-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {STEPS.map((step, index) => {
        const selected = index === activeIndex;
        const isGuidance = step.key === "reassurance";
        const panel = {
          className: "fg-pulled-panel",
          role: enhanced ? "tabpanel" : "group",
          id: `fg-pulled-panel-${step.key}`,
          "aria-labelledby": enhanced ? `fg-pulled-tab-${step.key}` : undefined,
          "aria-label": enhanced ? undefined : `${String(index + 1).padStart(2, "0")}. ${step.label}`,
          hidden: enhanced && !selected,
        };
        if (step.key === "review") {
          return (
            <div key={step.key} {...panel}>
              {(!enhanced || selected) && (
                <PulledOverReview
                  enhanced={enhanced}
                  showFirearm={example !== "No"}
                  index={reviewIndex}
                  onPageChange={setReviewIndex}
                  onBack={() => selectStep(index - 1)}
                  onRestart={() => resetJourney(0)}
                />
              )}
            </div>
          );
        }
        const content = screenFor(step, example);
        const src = `${CAPTURES}/${content.image}.png`;
        return (
          <div key={step.key} {...panel}>
            <div
              className={`fg-pulled-copy ${styles.copy}`}
              data-guidance={isGuidance || undefined}
            >
              <p className="fg-pulled-state">
                {isGuidance
                  ? `${answer ? "Answer" : "Example answer"} · ${example}`
                  : step.label}
              </p>
              <p className="fg-pulled-decision">{content.decision}</p>
              <p id={`fg-pulled-detail-${step.key}`} className="fg-pulled-detail">{content.detail}</p>
              <p className="fg-pulled-progress" aria-hidden="true">
                {String(index + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
              </p>
            </div>
            <div className="fg-pulled-phone">
              <PhoneFrame variant="screenshot">
                <Image
                  src={src}
                  alt={content.alt}
                  width={1290}
                  height={2796}
                  unoptimized
                  className="fg-feature-shot"
                />
                {enhanced && step.key === "toolkit" && (
                  <button
                    type="button"
                    className={`${styles.target} ${styles.pulledOver}`}
                    aria-label="Pulled-over"
                    onClick={() => resetJourney(1)}
                  />
                )}
                {enhanced && step.key === "question" && (
                  <div className={styles.answers} role="group" aria-label="Are you armed? Choose a sample answer">
                    {ANSWERS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={styles.target}
                        aria-label={option}
                        aria-current={answer === option ? "true" : undefined}
                        onClick={() => {
                          if (option !== answer) setReviewIndex(0);
                          setAnswer(option);
                          selectStep(2);
                        }}
                      />
                    ))}
                  </div>
                )}
                {enhanced && isGuidance && (
                  <button
                    type="button"
                    className={`${styles.target} ${styles.continue}`}
                    aria-label="Continue to contact"
                    aria-describedby={`fg-pulled-detail-${step.key}`}
                    onClick={() => selectStep(3)}
                  />
                )}
                {enhanced && step.key === "contact" && (
                  <button
                    type="button"
                    className={`${styles.target} ${styles.review}`}
                    aria-label="Review guidance"
                    onClick={() => selectStep(4)}
                  />
                )}
                {enhanced && selected && step.key !== "toolkit" && (
                  <PulledOverExit recording={step.key !== "question"} onExit={() => resetJourney(0)} />
                )}
              </PhoneFrame>
            </div>
            <div className={`fg-pulled-interaction ${styles.interaction}`} hidden={!enhanced}>
              {step.key === "contact" ? (
                <p className="fg-pulled-contact-note">
                  This demo can’t call, text, or share your location.
                </p>
              ) : null}
              <div
                aria-label={`${step.label} controls`}
                className={`fg-pulled-controls ${styles.controls}`}
                role="group"
              >
                {index > 0 ? (
                  <button
                    className="fg-pulled-control fg-pulled-control--back reader-control"
                    onClick={() => selectStep(index - 1)}
                    type="button"
                  >
                    {isGuidance ? "Change answer" : "Back"}
                  </button>
                ) : null}
                {step.key === "contact" && (
                  <button
                    className="fg-pulled-control fg-pulled-control--continue reader-control"
                    onClick={() => selectStep(4)}
                    type="button"
                  >
                    Review
                  </button>
                )}
                {step.key === "contact" ? (
                  <button
                    className="fg-pulled-control fg-pulled-control--restart reader-control"
                    onClick={() => resetJourney(0)}
                    type="button"
                  >
                    Restart
                  </button>
                ) : step.key !== "question" ? (
                  <button
                    className="fg-pulled-control fg-pulled-control--continue reader-control"
                    onClick={() => step.key === "toolkit" ? resetJourney(1) : selectStep(index + 1)}
                    type="button"
                  >
                    Continue
                  </button>
                ) : null}
                <button
                  type="button"
                  className={`fg-pulled-control reader-control ${styles.enlarge}`}
                  aria-label={`Enlarge ${step.label} screenshot`}
                  aria-haspopup="dialog"
                  title="Enlarge screenshot"
                  onClick={() => openLightbox(src, content.alt, 1290, 2796, {
                    unoptimized: true,
                  })}
                >
                  <CommandIcon name="enlarge" />
                  <span>Enlarge</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
