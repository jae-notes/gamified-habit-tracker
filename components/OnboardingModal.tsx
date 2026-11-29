"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Compass,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type {
  DailyTimeBudget,
  Hero,
  OnboardingApiResponse,
} from "@/lib/types";

interface OnboardingModalProps {
  open: boolean;
  hero: Hero;
  isReroll: boolean;
  mockGmMode: boolean;
  onClose?: () => void;
  onCompleted: (response: OnboardingApiResponse) => void;
}

const OCCUPATION_PRESETS = [
  "Developer",
  "Chef / Culinary",
  "Creator / Designer",
  "Fitness / Athlete",
  "Student",
  "Entrepreneur",
] as const;

const TIME_BUDGET_OPTIONS: Array<{
  value: DailyTimeBudget;
  label: string;
  sub: string;
}> = [
  { value: "30m", label: "30 min", sub: "Quick 10–15m daily habits" },
  { value: "1h", label: "1 hour", sub: "Balanced craft + wellness" },
  { value: "2h+", label: "2+ hours", sub: "Deep sprints & mastery" },
];

export function OnboardingModal({
  open,
  hero,
  isReroll,
  mockGmMode,
  onClose,
  onCompleted,
}: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(hero.name);
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [customOccupation, setCustomOccupation] = useState("");
  const [focusGoals, setFocusGoals] = useState(hero.focusGoals);
  const [dailyTimeBudget, setDailyTimeBudget] = useState<DailyTimeBudget>(
    hero.dailyTimeBudget
  );
  const [replaceActiveQuests, setReplaceActiveQuests] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setName(hero.name || "Aria");
    setFocusGoals(hero.focusGoals || "");
    setDailyTimeBudget(hero.dailyTimeBudget || "1h");
    setReplaceActiveQuests(true);
    setError(null);

    const existingOcc = hero.occupation?.trim() || "";
    if (!existingOcc) {
      setSelectedPreset("");
      setCustomOccupation("");
    } else if (
      (OCCUPATION_PRESETS as readonly string[]).includes(existingOcc)
    ) {
      setSelectedPreset(existingOcc);
      setCustomOccupation("");
    } else {
      setSelectedPreset("Custom");
      setCustomOccupation(existingOcc);
    }
  }, [open, hero]);

  if (!open) return null;

  const resolvedOccupation =
    selectedPreset === "Custom" ? customOccupation.trim() : selectedPreset;

  function handleNextStep() {
    if (!name.trim()) {
      setError("Enter your Hero Name to register with the Guild.");
      return;
    }
    if (!resolvedOccupation) {
      setError("Pick a class preset or enter your Custom occupation.");
      return;
    }
    setError(null);
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !resolvedOccupation) {
      setStep(1);
      setError("Hero Name and Occupation are required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          occupation: resolvedOccupation,
          focusGoals: focusGoals.trim(),
          dailyTimeBudget,
          replaceActiveQuests,
          forceMock: mockGmMode,
        }),
      });

      const data = (await res.json()) as OnboardingApiResponse & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Guild Registration failed. Please try again.");
        return;
      }

      onCompleted(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the Guild Hall. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-[#040610]/88 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="pixel-panel w-full sm:max-w-lg max-h-[92vh] overflow-y-auto p-4 sm:p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 flex flex-col gap-4 border-amber-400/80 border-b-0 sm:border-b-[3px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b-2 border-[#2a3356] pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-950/90 border border-amber-400/80 text-amber-300 font-pixel text-[8px]">
              <Compass className="h-3 w-3" />
              STEP {step} OF 2 · GUILD REGISTRATION
            </div>
            <h2
              id="onboarding-title"
              className="font-pixel text-xs sm:text-sm text-white mt-2 leading-relaxed"
            >
              {isReroll ? "RE-ROLL CLASS & GOALS" : "WELCOME TO PIXEL QUEST"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {step === 1
                ? "Tell the AI Game Master who you are to forge your RPG Guild Title."
                : "Set your focus goals & daily pace so your quests stay realistic."}
            </p>
          </div>

          {isReroll && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close Guild Registration"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-1.5 bg-amber-400" />
          <div
            className={`h-1.5 transition-colors ${
              step === 2 ? "bg-amber-400" : "bg-[#232b4a]"
            }`}
          />
        </div>

        {error && (
          <div className="p-2.5 bg-rose-950/90 border-2 border-rose-500 text-rose-200 text-xs">
            {error}
          </div>
        )}

        {step === 1 ? (
          <div className="flex flex-col gap-4">
            {/* Hero Name */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="onboarding-hero-name"
                className="font-pixel text-[9px] text-amber-300"
              >
                HERO NAME
              </label>
              <input
                id="onboarding-hero-name"
                type="text"
                maxLength={28}
                placeholder="e.g., Aria, Kai, Marco..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pixel-panel-inset px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Real-World Occupation Presets + Custom */}
            <div className="flex flex-col gap-2">
              <span className="font-pixel text-[9px] text-amber-300">
                REAL-WORLD OCCUPATION / CRAFT
              </span>
              <div className="grid grid-cols-2 gap-2">
                {OCCUPATION_PRESETS.map((preset) => {
                  const active = selectedPreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset);
                        setError(null);
                      }}
                      className={`px-3 py-2.5 text-left text-xs font-mono border-2 transition-colors cursor-pointer ${
                        active
                          ? "bg-amber-400/20 border-amber-400 text-amber-200 font-semibold"
                          : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPreset("Custom");
                    setError(null);
                  }}
                  className={`col-span-2 px-3 py-2.5 text-left text-xs font-mono border-2 transition-colors cursor-pointer flex items-center justify-between ${
                    selectedPreset === "Custom"
                      ? "bg-cyan-400/15 border-cyan-400 text-cyan-200 font-semibold"
                      : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <span>Custom Occupation</span>
                  <span className="text-[10px] text-slate-400">
                    Any profession works
                  </span>
                </button>
              </div>

              {selectedPreset === "Custom" && (
                <input
                  id="onboarding-custom-occupation"
                  type="text"
                  maxLength={60}
                  autoFocus
                  placeholder="e.g., Pediatric Nurse, Jazz Pianist, Architect, Baker..."
                  value={customOccupation}
                  onChange={(e) => setCustomOccupation(e.target.value)}
                  className="pixel-panel-inset px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#2a3356]">
              <button
                type="button"
                onClick={handleNextStep}
                className="pixel-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-400 text-[#0b0e17] px-5 py-2.5 font-pixel text-[10px] cursor-pointer"
              >
                NEXT: GOALS &amp; PACE
                <ArrowRight className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Personal Focus Goals */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="onboarding-goals"
                className="font-pixel text-[9px] text-cyan-300"
              >
                1–3 PERSONAL FOCUS GOALS
              </label>
              <textarea
                id="onboarding-goals"
                rows={3}
                maxLength={400}
                placeholder="e.g., Develop new seasonal menu, stretch after shifts, cut sugar"
                value={focusGoals}
                onChange={(e) => setFocusGoals(e.target.value)}
                className="pixel-panel-inset px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
              <span className="text-[11px] text-slate-400">
                The AI GM weaves these directly into your starter quest board.
              </span>
            </div>

            {/* Daily Time Budget */}
            <div className="flex flex-col gap-2">
              <span className="font-pixel text-[9px] text-cyan-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                DAILY AVAILABLE TIME BUDGET
              </span>
              <div className="grid grid-cols-3 gap-2">
                {TIME_BUDGET_OPTIONS.map((opt) => {
                  const active = dailyTimeBudget === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDailyTimeBudget(opt.value)}
                      className={`p-2.5 border-2 text-center cursor-pointer transition-colors ${
                        active
                          ? "bg-cyan-400/20 border-cyan-400 text-white"
                          : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <div className="font-pixel text-[9px]">{opt.label}</div>
                      <div className="text-[10px] text-slate-400 mt-1 leading-tight">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Re-roll option to keep or replace existing active quests */}
            {isReroll && (
              <label className="pixel-panel-inset p-3 flex items-start justify-between gap-3 text-xs cursor-pointer">
                <div className="flex flex-col gap-0.5">
                  <span className="text-slate-100 font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Replace current active quests
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Archives old active quests and loads your fresh pack. Level,
                    XP, stats, streak &amp; Adventure Log stay intact.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={replaceActiveQuests}
                  onChange={(e) => setReplaceActiveQuests(e.target.checked)}
                  className="accent-amber-400 h-4 w-4 mt-0.5 shrink-0"
                />
              </label>
            )}

            {/* Summary Preview Pill */}
            <div className="pixel-panel-inset px-3 py-2 text-[11px] text-slate-300 flex items-center justify-between gap-2">
              <span className="truncate">
                Class Origin:{" "}
                <strong className="text-amber-300">{resolvedOccupation}</strong>
              </span>
              <span className="shrink-0 text-cyan-300 font-mono">
                {dailyTimeBudget}/day
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2a3356]">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 border-2 border-slate-600 bg-slate-900 text-slate-300 font-pixel text-[9px] hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                BACK
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="pixel-btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-amber-400 text-[#0b0e17] px-4 py-2.5 font-pixel text-[10px] cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    FORGING CLASS...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    FORGE MY GUILD
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
