"use client";

import { useState } from "react";
import { ExpandableImage } from "@/components/expandable-image";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { COLOR_TOKENS } from "@/lib/fresh-greens/design-tokens";
import styles from "./visual-origins.module.css";

const colorUses: Record<string, string> = {
  freshgreen: "Start a route",
  wiltedgreen: "Onboarding background",
  navy: "Safety shield outline",
  yellow: "Road hazard markers",
};

type Drawing = {
  file: string;
  screen: string;
  width: number;
  height: number;
  title: string;
  alt: string;
  expandedAlt: string;
};

const illustrations: Drawing[] = [
  {
    file: "at-the-wheel.svg", screen: "panel-1", width: 390, height: 475,
    title: "Drive like you know these roads",
    alt: "Two brown hands grip a steering wheel above a green hill.",
    expandedAlt: "Drive like you know these roads. The first onboarding screen places Continue over the steering wheel.",
  },
  {
    file: "for-us-by-us.svg", screen: "panel-2", width: 390, height: 565,
    title: "For us, by us",
    alt: "A driver sits on a hill beside a thought bubble about a street needing more light.",
    expandedAlt: "For us, by us. A seated driver says the street needs more lighting.",
  },
  {
    file: "your-viewpoint.svg", screen: "panel-3", width: 390, height: 475,
    title: "Your viewpoint is unique",
    alt: "A driver looks up at a crossed-out symbol in a thought bubble.",
    expandedAlt: "Your viewpoint is unique. The third onboarding screen introduces personal preferences for a drive.",
  },
];

const carStrip: Drawing = {
  file: "get-started-cars.png", screen: "get-started", width: 1446, height: 372,
  title: "Get Started and Log In",
  alt: "Four cars, one green and three white, with a trail of smoke behind them.",
  expandedAlt: "Get Started. Cars cross the horizon above Continue with Apple and Log In.",
};

const locationCar: Drawing = {
  file: "permissions-car.svg", screen: "permissions", width: 116, height: 81,
  title: "Permissions",
  alt: "A blue location pin above a small green car.",
  expandedAlt: "Permissions. The location pin and car sit above the explanation of location and microphone access.",
};

function DrawingFigure({
  drawing, frame, showScreen = false,
}: { drawing: Drawing; frame: string; showScreen?: boolean }) {
  const directory = "/projects/fresh-greens/process/onboarding";
  const screen = `${directory}/${drawing.screen}-screen.webp`;
  return (
    <figure>
      <div className={`${styles.plate} ${frame}`}>
        <ExpandableImage
          src={screen}
          previewSrc={showScreen ? screen : `${directory}/${drawing.file}`}
          previewSize={showScreen ? undefined : { width: drawing.width, height: drawing.height }}
          width={1290}
          height={2796}
          alt={showScreen ? drawing.expandedAlt : drawing.alt}
          expandedAlt={drawing.expandedAlt}
          unoptimized
        />
        <span className={styles.openIcon}><CommandIcon name="enlarge" /></span>
      </div>
      {!showScreen && <figcaption>{drawing.title}</figcaption>}
    </figure>
  );
}

export function GreenBookPalette() {
  return (
    <div
      className={styles.palette}
      data-evidence-proof="fresh-greens-palette"
      data-evidence-role="supporting"
      data-evidence-kind="comparison"
      data-evidence-chapter="fg-identity"
    >
      <div className={`project-section-body ${styles.paletteText}`}>
        <p>The greens on the cover of the Green Book gave me a place to start. On the map, I wanted a warning to look like a sign you’d see on the highway. That’s where the black symbols on yellow diamonds came from.</p>
      </div>
      <figure className={styles.cover}>
        <ExpandableImage src="/projects/fresh-greens/process/green-book-1940.webp"
          width={562} height={760} sizes="(max-width: 600px) 148px, 200px"
          alt="Green cover of the 1940 Negro Motorist Green-Book, with a printed list of services for travelers." />
        <figcaption>1940 edition. <a href="https://libguides.nypl.org/historicaltravels/travelguides">New York Public Library</a></figcaption>
      </figure>
      <ul className={styles.swatches} aria-label="Colors in the Fresh Greens app">
        {COLOR_TOKENS.filter((token) => token.name in colorUses).map((token) => (
          <li key={token.name}>
            <span className={styles.chip} style={{ backgroundColor: token.hex }} aria-hidden="true" />
            <span>{colorUses[token.name]}</span><code>{token.hex}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OnboardingGallery() {
  const [showScreens, setShowScreens] = useState(false);
  return (
    <section
      className={styles.gallery}
      aria-labelledby="fg-onboarding-title"
      data-evidence-proof="fresh-greens-onboarding"
      data-evidence-role="dominant"
      data-evidence-kind="sequence"
      data-evidence-chapter="fg-identity"
    >
      <h3 id="fg-onboarding-title" className="project-proof-target">Drawing the first three onboarding screens</h3>
      <p>My advisors and other designers asked what set Fresh Greens apart from Google Maps. I drew these screens in Illustrator to show how <strong>Black drivers help each other plan their routes</strong> by sharing what they notice on the road, like a street that needs more light.</p>
      <div className={styles.viewSwitch} role="group" aria-label="Onboarding view">
        <button type="button" aria-pressed={!showScreens} onClick={() => setShowScreens(false)}>Illustrations</button>
        <button type="button" aria-pressed={showScreens} onClick={() => setShowScreens(true)}>iOS screens</button>
      </div>
      <ol className={styles.panels} data-screens={showScreens} aria-label="Onboarding in app order">
        {illustrations.map((drawing) => (
          <li key={drawing.file}>
            <DrawingFigure drawing={drawing} frame={showScreens ? styles.device : styles.panel} showScreen={showScreens} />
          </li>
        ))}
      </ol>
      <div className={styles.carArt}>
        <DrawingFigure drawing={carStrip} frame={styles.horizon} />
        <DrawingFigure drawing={locationCar} frame={styles.permissionCar} />
      </div>
    </section>
  );
}
