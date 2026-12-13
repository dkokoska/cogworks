import React, { createContext, useContext, useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { ConceptText } from "./components/ConceptPopover";

const LEARNING_MODE_KEY = "cogworks_learning_mode_v1";
const CONCEPT_HINTS_KEY = "cogworks_concept_hints_v1";
const SHOWME_PACE_KEY = "cogworks_showme_pace_v1";
const SIM_SPEED_KEY = "cogworks_sim_speed_v1";

export type ShowMePace = "relaxed" | "normal" | "manual";
export type SimSpeed = 0.25 | 0.5 | 1;

interface LearningModeContextValue {
  learningMode: boolean;
  setLearningMode: (val: boolean) => void;
  toggleLearningMode: () => void;
  conceptHints: boolean;
  setConceptHints: (val: boolean) => void;
  toggleConceptHints: () => void;
  showMePace: ShowMePace;
  setShowMePace: (pace: ShowMePace) => void;
  simSpeed: SimSpeed;
  setSimSpeed: (speed: SimSpeed) => void;
  cycleSimSpeed: () => void;
}

const LearningModeContext = createContext<LearningModeContextValue>({
  learningMode: true,
  setLearningMode: () => {},
  toggleLearningMode: () => {},
  conceptHints: true,
  setConceptHints: () => {},
  toggleConceptHints: () => {},
  showMePace: "relaxed",
  setShowMePace: () => {},
  simSpeed: 0.5,
  setSimSpeed: () => {},
  cycleSimSpeed: () => {},
});

export function LearningModeProvider({ children }: { children: React.ReactNode }) {
  const [learningMode, setLearningModeState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(LEARNING_MODE_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  const [conceptHints, setConceptHintsState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(CONCEPT_HINTS_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  const [showMePace, setShowMePaceState] = useState<ShowMePace>(() => {
    try {
      const saved = window.localStorage.getItem(SHOWME_PACE_KEY);
      return saved === "normal" || saved === "manual" ? saved : "relaxed";
    } catch {
      return "relaxed";
    }
  });

  const [simSpeed, setSimSpeedState] = useState<SimSpeed>(() => {
    try {
      const saved = Number(window.localStorage.getItem(SIM_SPEED_KEY));
      return saved === 0.25 || saved === 1 ? saved : 0.5;
    } catch {
      return 0.5;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LEARNING_MODE_KEY, String(learningMode));
    } catch {
      // ignore storage errors
    }
  }, [learningMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CONCEPT_HINTS_KEY, String(conceptHints));
    } catch {
      // ignore storage errors
    }
  }, [conceptHints]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SHOWME_PACE_KEY, showMePace);
    } catch {
      // ignore storage errors
    }
  }, [showMePace]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIM_SPEED_KEY, String(simSpeed));
    } catch {
      // ignore storage errors
    }
  }, [simSpeed]);

  const cycleSimSpeed = () => {
    setSimSpeedState((prev) => (prev === 0.5 ? 0.25 : prev === 0.25 ? 1 : 0.5));
  };

  return (
    <LearningModeContext.Provider
      value={{
        learningMode,
        setLearningMode: setLearningModeState,
        toggleLearningMode: () => setLearningModeState((v) => !v),
        conceptHints,
        setConceptHints: setConceptHintsState,
        toggleConceptHints: () => setConceptHintsState((v) => !v),
        showMePace,
        setShowMePace: setShowMePaceState,
        simSpeed,
        setSimSpeed: setSimSpeedState,
        cycleSimSpeed,
      }}
    >
      {children}
    </LearningModeContext.Provider>
  );
}

export function useLearningMode() {
  return useContext(LearningModeContext);
}

export function IntuitionCallout({
  title = "Physical Intuition",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const { learningMode } = useLearningMode();
  if (!learningMode) return null;
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-100">
      <div className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
        <Lightbulb className="h-3.5 w-3.5" />
        <span>{title}</span>
      </div>
      <div className="text-xs leading-relaxed text-amber-100/90">
        {typeof children === "string" ? <ConceptText text={children} /> : children}
      </div>
    </div>
  );
}
