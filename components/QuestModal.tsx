"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  CheckSquare,
  Loader2,
  ScrollText,
  Sparkles,
  Square,
  X,
  Zap,
} from "lucide-react";
import {
  DIFFICULTY_CONFIG,
  STAT_CONFIG,
  VERIFICATION_MODE_CONFIG,
} from "@/lib/rpg";
import type {
  AppraiseQuestApiResponse,
  Difficulty,
  Frequency,
  GenerateQuestsApiResponse,
  Quest,
  QuestDraft,
  StatType,
  VerificationMode,
} from "@/lib/types";

export type QuestFormValues = QuestDraft;

interface QuestModalProps {
  open: boolean;
  editingQuest: Quest | null;
  mockGmMode: boolean;
  onClose: () => void;
  onSubmit: (values: QuestFormValues, editingId?: number) => Promise<void>;
  onBatchSubmit: (drafts: QuestDraft[]) => Promise<void>;
}

const DEFAULT_FORM: QuestFormValues = {
  title: "",
  description: "",
  statType: "STR",
  difficulty: "medium",
  frequency: "daily",
  verificationMode: "visual",
};

export function QuestModal({
  open,
  editingQuest,
  mockGmMode,
  onClose,
  onSubmit,
  onBatchSubmit,
}: QuestModalProps) {
  const [modalTab, setModalTab] = useState<"manual" | "resource">("manual");

  // Manual / GM Appraise state
  const [form, setForm] = useState<QuestFormValues>(DEFAULT_FORM);
  const [appraising, setAppraising] = useState(false);
  const [gmAppraisalNote, setGmAppraisalNote] = useState<string | null>(null);

  // Resource-to-Quest (AI) state
  const [resourceText, setResourceText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [drafts, setDrafts] = useState<QuestDraft[]>([]);
  const [selectedDraftIndices, setSelectedDraftIndices] = useState<number[]>(
    []
  );
  const [resourceSummary, setResourceSummary] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setModalTab("manual");
    setGmAppraisalNote(null);
    setResourceText("");
    setDrafts([]);
    setSelectedDraftIndices([]);
    setResourceSummary(null);
    setError(null);

    if (editingQuest) {
      setForm({
        title: editingQuest.title,
        description: editingQuest.description,
        statType: editingQuest.statType,
        difficulty: editingQuest.difficulty,
        frequency: editingQuest.frequency,
        verificationMode: editingQuest.verificationMode,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [open, editingQuest]);

  if (!open) return null;

  async function handleAutoAppraise() {
    if (!form.title.trim() && !form.description.trim()) {
      setError(
        "Enter a Quest Title or Description first so the GM can appraise it."
      );
      return;
    }

    setAppraising(true);
    setError(null);
    try {
      const res = await fetch("/api/appraise-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          forceMock: mockGmMode,
        }),
      });
      const data = (await res.json()) as AppraiseQuestApiResponse & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "GM appraisal failed.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        statType: data.statType,
        difficulty: data.difficulty,
        verificationMode: data.verificationMode,
      }));
      setGmAppraisalNote(data.gmNote);
    } catch (err) {
      setError(err instanceof Error ? err.message : "GM appraisal failed.");
    } finally {
      setAppraising(false);
    }
  }

  async function handleGenerateFromResource() {
    if (resourceText.trim().length < 8) {
      setError(
        "Paste a book table of contents, workout routine, recipe list, syllabus, or goal first."
      );
      return;
    }

    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceText: resourceText.trim(),
          forceMock: mockGmMode,
        }),
      });

      const data = (await res.json()) as GenerateQuestsApiResponse & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Failed to generate quests from resource.");
        return;
      }

      setDrafts(data.drafts);
      setSelectedDraftIndices(data.drafts.map((_, i) => i));
      setResourceSummary(data.gmSummary);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not forge quests from resource."
      );
    } finally {
      setGenerating(false);
    }
  }

  function toggleDraftIndex(index: number) {
    setSelectedDraftIndices((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  }

  async function handleAddSelectedDrafts() {
    const picked = drafts.filter((_, idx) =>
      selectedDraftIndices.includes(idx)
    );
    if (picked.length === 0) {
      setError("Select at least one quest draft to add to your board.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onBatchSubmit(picked);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save selected quests."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Please give your quest a title.");
      return;
    }
    if (!form.description.trim()) {
      setError("Please describe what counts as completing this quest.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(
        {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
        },
        editingQuest?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save quest.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-modal-title"
    >
      <div className="pixel-panel w-full sm:max-w-lg max-h-[92vh] overflow-y-auto p-4 sm:p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 flex flex-col gap-4 border-b-0 sm:border-b-[3px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2a3356] pb-3">
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-amber-400" />
            <h2
              id="quest-modal-title"
              className="font-pixel text-xs text-amber-300"
            >
              {editingQuest ? "EDIT QUEST SCROLL" : "FORGE NEW QUEST"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two Crisp Retro Tabs (only when forging a new quest) */}
        {!editingQuest && (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setModalTab("manual");
                setError(null);
              }}
              className={`py-2 px-2 border-2 font-pixel text-[9px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                modalTab === "manual"
                  ? "bg-amber-400/20 border-amber-400 text-amber-200"
                  : "bg-[#0e1120] border-[#2a3356] text-slate-400 hover:text-slate-200"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              MANUAL / GM APPRAISE
            </button>
            <button
              type="button"
              onClick={() => {
                setModalTab("resource");
                setError(null);
              }}
              className={`py-2 px-2 border-2 font-pixel text-[9px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                modalTab === "resource"
                  ? "bg-cyan-400/20 border-cyan-400 text-cyan-200"
                  : "bg-[#0e1120] border-[#2a3356] text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              FROM RESOURCE (AI)
            </button>
          </div>
        )}

        {error && (
          <div className="p-2.5 bg-rose-950/90 border-2 border-rose-500 text-rose-200 text-xs">
            {error}
          </div>
        )}

        {/* TAB 1: Manual / GM Auto-Appraise */}
        {modalTab === "manual" ? (
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quest-title"
                className="font-pixel text-[9px] text-slate-300"
              >
                QUEST TITLE
              </label>
              <input
                id="quest-title"
                type="text"
                maxLength={80}
                placeholder="e.g., Test New Seasonal Soup Base"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="pixel-panel-inset px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quest-desc"
                className="font-pixel text-[9px] text-slate-300"
              >
                DESCRIPTION &amp; VICTORY CONDITION
              </label>
              <textarea
                id="quest-desc"
                rows={3}
                maxLength={320}
                placeholder="What must the hero do to earn the Game Master's seal?"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="pixel-panel-inset px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            {/* Prominent ⚡ Auto-Appraise by GM Button */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={appraising}
                onClick={handleAutoAppraise}
                className="pixel-btn w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white border-cyan-300 py-2.5 px-3 font-pixel text-[9px] sm:text-[10px] cursor-pointer"
              >
                {appraising ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    GM IS APPRAISING EFFORT...
                  </>
                ) : (
                  <>
                    <Zap className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                    Auto-Appraise by GM
                  </>
                )}
              </button>

              {gmAppraisalNote && (
                <div className="p-2.5 bg-indigo-950/80 border-2 border-cyan-400/70 text-xs text-cyan-100 leading-relaxed">
                  <span className="font-pixel text-[8px] text-amber-300 mr-1.5">
                    GM APPRAISAL:
                  </span>
                  {gmAppraisalNote}
                </div>
              )}
            </div>

            {/* Stat Type */}
            <div className="flex flex-col gap-1.5">
              <span className="font-pixel text-[9px] text-slate-300">
                ATTRIBUTE REWARD (SHAPES YOUR WEAPON)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["STR", "INT", "WIS", "VIT"] as StatType[]).map((stat) => {
                  const meta = STAT_CONFIG[stat];
                  const active = form.statType === stat;
                  return (
                    <button
                      key={stat}
                      type="button"
                      onClick={() => setForm({ ...form, statType: stat })}
                      className={`p-2 border-2 text-center cursor-pointer transition-colors ${
                        active
                          ? "bg-slate-800 border-amber-400"
                          : "bg-[#0e1120] border-[#2a3356] hover:border-slate-500"
                      }`}
                    >
                      <div
                        className="font-pixel text-[10px]"
                        style={{ color: meta.color }}
                      >
                        {stat}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {meta.fullName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty & Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-pixel text-[9px] text-slate-300">
                  DIFFICULTY
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => {
                    const cfg = DIFFICULTY_CONFIG[d];
                    const active = form.difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setForm({ ...form, difficulty: d })}
                        className={`py-2 px-1 border-2 text-center cursor-pointer ${
                          active
                            ? "bg-slate-800 border-amber-400 text-white"
                            : "bg-[#0e1120] border-[#2a3356] text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        <div className="font-pixel text-[8px]">{cfg.label}</div>
                        <div className="text-[10px] text-cyan-300 mt-0.5">
                          {cfg.baseXp} XP
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-pixel text-[9px] text-slate-300">
                  FREQUENCY
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["daily", "weekly"] as Frequency[]).map((f) => {
                    const active = form.frequency === f;
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setForm({ ...form, frequency: f })}
                        className={`py-2.5 border-2 font-pixel text-[9px] uppercase cursor-pointer ${
                          active
                            ? "bg-slate-800 border-amber-400 text-white"
                            : "bg-[#0e1120] border-[#2a3356] text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Verification Mode */}
            <div className="flex flex-col gap-1.5">
              <span className="font-pixel text-[9px] text-slate-300">
                AI GAME MASTER VERIFICATION MODE
              </span>
              <div className="grid grid-cols-1 gap-2">
                {(
                  ["visual", "grounded", "reflection"] as VerificationMode[]
                ).map((m) => {
                  const cfg = VERIFICATION_MODE_CONFIG[m];
                  const active = form.verificationMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setForm({ ...form, verificationMode: m })}
                      className={`p-2.5 border-2 text-left cursor-pointer transition-colors ${
                        active
                          ? "bg-indigo-950/80 border-cyan-400"
                          : "bg-[#0e1120] border-[#2a3356] hover:border-slate-500"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[9px] text-white">
                          {cfg.label}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[9px] font-mono border ${cfg.badgeClass}`}
                        >
                          {cfg.shortLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {cfg.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2a3356]">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 border-2 border-slate-600 bg-slate-900 text-slate-300 font-pixel text-[9px] hover:bg-slate-800 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="pixel-btn bg-amber-400 text-[#0c0e1a] px-4 py-2 font-pixel text-[10px] cursor-pointer"
              >
                {submitting
                  ? "SAVING..."
                  : editingQuest
                    ? "SAVE CHANGES"
                    : "POST QUEST"}
              </button>
            </div>
          </form>
        ) : (
          /* TAB 2: From Resource (AI) Multi-Quest Generator */
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="resource-input"
                className="font-pixel text-[9px] text-cyan-300"
              >
                PASTE ANY PERSONAL RESOURCE OR GOAL
              </label>
              <textarea
                id="resource-input"
                rows={5}
                value={resourceText}
                onChange={(e) => setResourceText(e.target.value)}
                placeholder={`Paste a book's Table of Contents, workout split, recipe list, study syllabus, or free-form goal...\n\nExample:\n- Knife skills & julienne prep drill\n- Master mother sauces: Bechamel & Veloute\n- Evening lower-back mobility stretch\n- Weekly seasonal tasting menu sketch`}
                className="pixel-panel-inset px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-y"
              />
            </div>

            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateFromResource}
              className="pixel-btn w-full inline-flex items-center justify-center gap-2 bg-cyan-400 text-[#0b0e17] py-2.5 px-4 font-pixel text-[10px] cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  FORGING QUEST DRAFTS...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Forge Quests from Resource
                </>
              )}
            </button>

            {resourceSummary && (
              <div className="p-2.5 bg-indigo-950/75 border-2 border-cyan-500/60 text-xs text-cyan-100">
                {resourceSummary}
              </div>
            )}

            {/* Selectable Checkbox Draft Cards (Human-in-the-loop) */}
            {drafts.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="font-pixel text-[9px] text-amber-300">
                    SELECT QUESTS TO ADD ({selectedDraftIndices.length}/
                    {drafts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDraftIndices(
                        selectedDraftIndices.length === drafts.length
                          ? []
                          : drafts.map((_, i) => i)
                      )
                    }
                    className="text-cyan-300 hover:underline cursor-pointer"
                  >
                    {selectedDraftIndices.length === drafts.length
                      ? "Clear all"
                      : "Select all"}
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {drafts.map((draft, idx) => {
                    const checked = selectedDraftIndices.includes(idx);
                    const stat = STAT_CONFIG[draft.statType];
                    const diff = DIFFICULTY_CONFIG[draft.difficulty];
                    const mode =
                      VERIFICATION_MODE_CONFIG[draft.verificationMode];
                    return (
                      <button
                        key={`${draft.title}-${idx}`}
                        type="button"
                        onClick={() => toggleDraftIndex(idx)}
                        className={`pixel-panel-inset p-3 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                          checked
                            ? "border-amber-400 bg-[#171d36]"
                            : "opacity-65 hover:opacity-90"
                        }`}
                      >
                        <span className="mt-0.5 shrink-0 text-amber-300">
                          {checked ? (
                            <CheckSquare className="h-4 w-4" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-500" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span
                              className={`px-1.5 py-0.5 text-[8px] font-pixel border ${stat.badgeClass}`}
                            >
                              {stat.label}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 text-[8px] font-pixel border ${diff.badgeClass}`}
                            >
                              {diff.label} · {diff.baseXp} XP
                            </span>
                            <span
                              className={`px-1.5 py-0.5 text-[9px] font-mono border ${mode.badgeClass}`}
                            >
                              {mode.shortLabel}
                            </span>
                            <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-slate-900 border border-slate-700 text-slate-300">
                              {draft.frequency}
                            </span>
                          </div>
                          <p className="font-pixel text-[10px] text-white leading-snug">
                            {draft.title}
                          </p>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {draft.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2a3356]">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 border-2 border-slate-600 bg-slate-900 text-slate-300 font-pixel text-[9px] hover:bg-slate-800 cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="button"
                    disabled={submitting || selectedDraftIndices.length === 0}
                    onClick={handleAddSelectedDrafts}
                    className="pixel-btn bg-amber-400 text-[#0b0e17] px-4 py-2 font-pixel text-[10px] cursor-pointer"
                  >
                    {submitting
                      ? "ADDING..."
                      : `Add Selected Quests (${selectedDraftIndices.length})`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
