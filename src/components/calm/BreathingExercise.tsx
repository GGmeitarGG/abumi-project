"use client";

import { useState, useEffect, useRef } from "react";

type Phase = "idle" | "inhale" | "hold" | "exhale";

const PHASES: { name: Phase; duration: number; label: string }[] = [
  { name: "inhale", duration: 4000, label: "שאפו..." },
  { name: "hold", duration: 4000, label: "החזיקו..." },
  { name: "exhale", duration: 6000, label: "נשפו..." },
];

const phaseStyles: Record<Phase, string> = {
  idle: "scale-75 opacity-50",
  inhale: "scale-125 opacity-100",
  hold: "scale-125 opacity-90",
  exhale: "scale-75 opacity-60",
};

const phaseDurations: Record<Phase, string> = {
  idle: "duration-500",
  inhale: "duration-[4000ms]",
  hold: "duration-[4000ms]",
  exhale: "duration-[6000ms]",
};

export function BreathingExercise() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [cycles, setCycles] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      setPhase("idle");
      return;
    }

    let phaseIndex = 0;

    const next = () => {
      const current = PHASES[phaseIndex];
      setPhase(current.name);

      timeoutRef.current = setTimeout(() => {
        phaseIndex = (phaseIndex + 1) % PHASES.length;
        if (phaseIndex === 0) setCycles((c) => c + 1);
        next();
      }, current.duration);
    };

    next();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [active]);

  const handleToggle = () => {
    if (active) {
      setActive(false);
      setCycles(0);
    } else {
      setActive(true);
    }
  };

  const label =
    phase === "idle"
      ? "לחצו להתחיל"
      : PHASES.find((p) => p.name === phase)?.label;

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <div className="relative flex h-64 w-64 items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-br from-primary via-secondary to-lavender transition-all ease-in-out ${phaseStyles[phase]} ${phaseDurations[phase]}`}
        />
        <div
          className={`absolute inset-4 rounded-full bg-gradient-to-br from-primary-light to-secondary-light transition-all ease-in-out ${phaseStyles[phase]} ${phaseDurations[phase]}`}
          style={{ transitionDelay: "50ms" }}
        />
        <span className="relative z-10 text-center text-xl font-semibold text-heading">
          {label}
        </span>
      </div>

      {active && cycles > 0 && (
        <p className="text-sm text-muted">
          סיבובים: {cycles}
        </p>
      )}

      <button
        onClick={handleToggle}
        className={`rounded-2xl px-8 py-3 text-lg font-medium transition-all duration-300 ${
          active
            ? "bg-rose-light text-heading hover:bg-rose"
            : "bg-primary text-white hover:bg-primary-dark hover:shadow-md"
        }`}
      >
        {active ? "⏸️ עצור" : "▶️ התחילו לנשום"}
      </button>

      <div className="max-w-sm text-center text-sm leading-relaxed text-muted">
        שאיפה של 4 שניות, החזקה של 4 שניות, נשיפה של 6 שניות.
        <br />
        נשימות עמוקות עוזרות להרגע 💙
      </div>
    </div>
  );
}
