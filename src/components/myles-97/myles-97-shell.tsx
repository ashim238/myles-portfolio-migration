"use client";

import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { defaultSceneId, isSceneId, sceneStorageKey, type SceneId } from "./studio-scenes";
import { ParkedStudio } from "./parked-studio";
import { BootSequence, type BootCompletion } from "@/components/myles-97/boot-sequence";
import type { LoosePartSummary } from "@/components/myles-97/loose-parts-program";
import { Pocket97Shell } from "@/components/myles-97/pocket-97-shell";
import { usePocket97 } from "@/components/myles-97/use-pocket-97";
import { WorkstationDesktop } from "@/components/myles-97/workstation-desktop";
import { SYSTEM_PROGRAM_IDS, type ProgramDefinition } from "@/lib/myles-97/programs";
import {
  loadPersistedWorkstation,
  saveLocalWorkstation,
  saveSessionWorkstation,
} from "@/lib/myles-97/persistence";
import {
  createInitialWorkstationState,
  workstationReducer,
  type WorkstationState,
} from "@/lib/myles-97/state";

export type Myles97ShellProps = {
  programs: readonly ProgramDefinition[];
  looseParts: readonly LoosePartSummary[];
};

type HydrationSnapshot = {
  complete: boolean;
  state: WorkstationState | null;
};

type HydrationStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => boolean;
  getServerSnapshot: () => boolean;
  markComplete: () => void;
};

function hasPreparedEntrance() {
  return typeof document !== "undefined" && document.documentElement.dataset.m97ColdBoot === "pending"
    && !isSceneId(window.location.hash.slice(1));
}

function createHydrationStore(): HydrationStore {
  let complete = false;
  const listeners = new Set<() => void>();

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      return complete;
    },
    getServerSnapshot() {
      return false;
    },
    markComplete() {
      if (complete) return;
      complete = true;
      for (const listener of listeners) listener();
    },
  };
}

export function Myles97Shell({ programs, looseParts }: Myles97ShellProps) {
  const [state, dispatch] = useReducer(
    workstationReducer,
    undefined,
    createInitialWorkstationState,
  );
  const hydration = useRef<HydrationSnapshot>({
    complete: false,
    state: null,
  });
  const persistenceReady = useRef(false);
  const [hydrationStore] = useState(createHydrationStore);
  const hydrated = useSyncExternalStore(
    hydrationStore.subscribe,
    hydrationStore.getSnapshot,
    hydrationStore.getServerSnapshot,
  );
  const pocket = usePocket97();
  const [bootActive, setBootActive] = useState(false);
  const [power, setPower] = useState<"on" | "off" | "parked" | "starting">(
    () => hasPreparedEntrance() ? "starting" : "on",
  );
  const [sceneId, setSceneId] = useState<SceneId>(defaultSceneId);
  const [cycle, setCycle] = useState(0);
  const restoreStart = useRef(false);

  const showingDesk = power === "off" || power === "parked";
  const desktopInert = hydrated && (bootActive || power !== "on");

  function turnOn() {
    if (isSceneId(window.location.hash.slice(1))) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    restoreStart.current = true;
    setCycle(previous => previous + 1);
    setPower("starting");
  }

  useEffect(() => {
    if (power !== "on" || bootActive || !restoreStart.current) return;
    restoreStart.current = false;
    document.querySelector<HTMLButtonElement>(
      'button[aria-controls="myles97-start-menu"], button[aria-controls="pocket97-start-sheet"]',
    )?.focus({ preventScroll: true });
  }, [bootActive, power]);

  useEffect(() => {
    const saved = loadPersistedWorkstation();
    // Only the document's first-paint script can request an automatic entrance.
    // Client-side returns, history restorations and an expired poster resume the desktop.
    const loaded = saved.bootCompleted || hasPreparedEntrance() ? saved : { ...saved, bootCompleted: true };
    hydration.current = { complete: true, state: loaded };
    dispatch({ type: "hydrate", state: loaded });
  }, []);

  useEffect(() => {
    const loaded = hydration.current.state;
    if (!hydration.current.complete || !loaded) return;

    if (!persistenceReady.current) {
      if (state !== loaded) return;
      persistenceReady.current = true;
      hydrationStore.markComplete();
    }

    saveLocalWorkstation(state);
    saveSessionWorkstation(state);
  }, [hydrationStore, state]);

  useEffect(() => {
    if (hydrated) delete document.documentElement.dataset.m97ColdBoot;
  }, [hydrated]);

  useEffect(() => {
    function openFragment(event?: HashChangeEvent) {
      const fragment = window.location.hash.slice(1);
      if (isSceneId(fragment)) {
        setSceneId(fragment);
        try { sessionStorage.setItem(sceneStorageKey, fragment); } catch {}
        setPower("parked");
        return;
      }
      try {
        const previous = sessionStorage.getItem(sceneStorageKey);
        if (isSceneId(previous)) setSceneId(previous);
      } catch {}
      if (event && isSceneId(new URL(event.oldURL).hash.slice(1))) {
        // Back can leave a parked scene while its original cold boot is still pending.
        // Returning to the desktop completes that visit, so focus stays on Start.
        dispatch({ type: "boot-complete" });
        restoreStart.current = true;
        setPower(current => current === "parked" ? "on" : current);
        const destination = fragment === "projects" ? "selected-work" : fragment;
        const systemProgram = SYSTEM_PROGRAM_IDS.find(id => id === destination);
        if (systemProgram) dispatch({ type: "open", id: systemProgram });
      }
      const project = programs.find(program => program.id === fragment);
      if (project) window.location.replace(project.href);
    }
    openFragment();
    window.addEventListener("hashchange", openFragment);
    return () => window.removeEventListener("hashchange", openFragment);
  }, [programs]);

  const completeBoot = useCallback((reason: BootCompletion) => {
    if (reason === "skipped" || document.activeElement?.classList.contains("myles97-boot-skip")) {
      restoreStart.current = true;
    }
    dispatch({ type: "boot-complete" });
    setPower("on");
  }, []);

  return (
    <main
      id="main-content"
      className="myles97-shell"
      data-studio={sceneId}
      data-m97-initializing={hydrated ? undefined : ""}
      data-m97-contrast={state.displayPreferences.highContrast ? "high" : "default"}
      data-m97-motion={state.displayPreferences.reduceMotion ? "reduce" : "full"}
      data-m97-shell={pocket ? "pocket" : "workstation"}
    >
      <div className="desk-contents" inert={desktopInert || undefined} aria-hidden={desktopInert || undefined}>
        {pocket ? (
          <Pocket97Shell
            programs={programs}
            looseParts={looseParts}
            state={state}
            dispatch={dispatch}
            onTurnOff={() => setPower("off")}
          />
        ) : (
          <WorkstationDesktop
            programs={programs}
            looseParts={looseParts}
            state={state}
            dispatch={dispatch}
            onTurnOff={() => setPower("off")}
          />
        )}
      </div>
      {showingDesk && (
        <ParkedStudio sceneId={sceneId} direction={pocket || power === "parked" ? "still" : "out"}
          reduceMotion={state.displayPreferences.reduceMotion} turnOn={turnOn} />
      )}
      <BootSequence
        key={cycle}
        sceneId={sceneId}
        eligible={hydrated && power === "starting"}
        reduceMotion={pocket || state.displayPreferences.reduceMotion}
        onComplete={completeBoot}
        onActiveChange={setBootActive}
      />
    </main>
  );
}
