"use client";

import React, { useState } from "react";
import {
  BookOpenCheck,
  Camera,
  CheckCircle2,
  Feather,
  Pencil,
  Plus,
  ScrollText,
  Shield,
  Sparkles,
  Sword,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  DIFFICULTY_CONFIG,
  getQuestHpHeal,
  getStreakMultiplier,
  STAT_CONFIG,
  VERIFICATION_MODE_CONFIG,
} from "@/lib/rpg";
import type {
  Frequency,
  HpStatus,
  Quest,
  StatType,
  VerificationMode,
} from "@/lib/types";

interface QuestBoardProps {
  quests: Quest[];
  streak: number;
  maxHp: number;
  hpStatus: HpStatus;
  allowRepeat: boolean;
  onNewQuest: () => void;
  onEditQuest: (quest: Quest) => void;
  onDeleteQuest: (quest: Quest) => Promise<void>;
  onCompleteQuest: (quest: Quest) => void;
}

const STAT_ICON: Record<StatType, React.ReactNode> = {
  STR: <Sword className="h-3.5 w-3.5" />,
  INT: <Wand2 className="h-3.5 w-3.5" />,
  WIS: <Sparkles className="h-3.5 w-3.5" />,
  VIT: <Shield className="h-3.5 w-3.5" />,
};

const MODE_ICON: Record<VerificationMode, React.ReactNode> = {
  visual: <Camera className="h-3 w-3" />,
  grounded: <BookOpenCheck className="h-3 w-3" />,
  reflection: <Feather className="h-3 w-3" />,
};

export function QuestBoard({
  quests,
  streak,
  maxHp,
  hpStatus,
  allowRepeat,
  onNewQuest,
  onEditQuest,
  onDeleteQuest,
  onCompleteQuest,
}: QuestBoardProps) {
  const [filter, setFilter] = useState<"all" | Frequency>("all");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const isExhausted = hpStatus === "exhausted";
  const streakMult = isExhausted ? 1.0 : getStreakMultiplier(streak);

  const filteredQuests = quests.filter((q) =>
    filter === "all" ? true : q.frequency === filter
  );

  const completedCount = quests.filter((q) => q.completedThisPeriod).length;

  async function handleDelete(quest: Quest) {
    setDeletingId(quest.id);
    try {
      await onDeleteQuest(quest);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="pixel-panel p-3.5 sm:p-5 flex flex-col gap-3.5 sm:gap-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#2a3356] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
            <h2 className="font-pixel text-[11px] sm:text-sm text-amber-300 tracking-wide">
              GUILD QUEST BOARD
            </h2>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
            {completedCount} of {quests.length} quests cleared this period
          </p>
        </div>

        {/* Shown on desktop; mobile uses the bottom-right thumb-friendly FAB */}
        <button
          type="button"
          onClick={onNewQuest}
          className="hidden lg:inline-flex pixel-btn items-center gap-1.5 bg-amber-400 text-[#0c0e1a] px-3 py-2 font-pixel text-[10px] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 stroke-[3]" />
          NEW QUEST
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          {(["all", "daily", "weekly"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-2.5 py-1.5 text-[9px] sm:text-[10px] font-pixel border-2 transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600/90 border-indigo-300 text-white"
                    : "bg-[#0e1120] border-[#2a3356] text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.toUpperCase()}
              </button>
            );
          })}
        </div>

        {allowRepeat && (
          <span className="px-2 py-0.5 text-[10px] bg-fuchsia-950/90 border border-fuchsia-400/70 text-fuchsia-200 font-mono">
            Repeat Unlocked
          </span>
        )}
      </div>

      {/* Quest Cards */}
      {filteredQuests.length === 0 ? (
        <div className="pixel-panel-inset p-6 sm:p-8 text-center flex flex-col items-center gap-3">
          <ScrollText className="h-8 w-8 text-slate-500" />
          <p className="font-pixel text-[10px] text-slate-300">
            NO ACTIVE QUESTS IN THIS TAB
          </p>
          <p className="text-xs text-slate-400 max-w-sm">
            Tap the + button to post a new daily or weekly habit quest.
          </p>
          <button
            type="button"
            onClick={onNewQuest}
            className="pixel-btn bg-amber-400 text-[#0c0e1a] px-3 py-2 font-pixel text-[10px] cursor-pointer"
          >
            + CREATE QUEST
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredQuests.map((quest) => {
            const diff = DIFFICULTY_CONFIG[quest.difficulty];
            const stat = STAT_CONFIG[quest.statType];
            const mode = VERIFICATION_MODE_CONFIG[quest.verificationMode];
            const boostedXp = Math.round(diff.baseXp * streakMult);
            const isLocked = Boolean(quest.completedThisPeriod && !allowRepeat);

            return (
              <article
                key={quest.id}
                className={`pixel-panel-inset p-3.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3 transition-colors ${
                  isLocked
                    ? "border-emerald-600/50 bg-[#0d171c]"
                    : "hover:border-[#5a6aa8]"
                }`}
              >
                {/* Top Badges & Edit/Delete */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9px] sm:text-[10px] font-pixel border ${stat.badgeClass}`}
                    >
                      {STAT_ICON[quest.statType]}
                      {stat.label}
                    </span>

                    <span
                      className={`px-2 py-0.5 text-[9px] sm:text-[10px] font-pixel border ${diff.badgeClass}`}
                    >
                      {diff.label} · {diff.baseXp} XP
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono border ${mode.badgeClass}`}
                      title={mode.description}
                    >
                      {MODE_ICON[quest.verificationMode]}
                      {mode.shortLabel}
                    </span>

                    <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-slate-900 border border-slate-700 text-slate-300">
                      {quest.frequency}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditQuest(quest)}
                      className="p-2 text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 border border-transparent hover:border-slate-600 cursor-pointer"
                      title="Edit Quest"
                      aria-label={`Edit ${quest.title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === quest.id}
                      onClick={() => handleDelete(quest)}
                      className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 border border-transparent hover:border-rose-500/50 cursor-pointer disabled:opacity-40"
                      title="Delete Quest"
                      aria-label={`Delete ${quest.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-pixel text-[11px] sm:text-xs text-white leading-relaxed">
                    {quest.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-300 mt-1 leading-relaxed">
                    {quest.description}
                  </p>
                </div>

                {/* Footer Row: Reward preview + Action CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#1e2642]">
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 flex-wrap">
                    <span>
                      <strong className="text-cyan-300">
                        ~{boostedXp} XP
                      </strong>
                      {isExhausted ? (
                        <span className="text-rose-300 font-semibold ml-1">
                          (1.0x · PAUSED EXHAUSTED)
                        </span>
                      ) : (
                        streakMult > 1 && (
                          <span className="text-amber-300 ml-1">
                            ({streakMult.toFixed(1)}x)
                          </span>
                        )
                      )}
                    </span>
                    <span className="text-slate-600">•</span>
                    <strong style={{ color: stat.color }}>
                      +{diff.baseStatGain} {stat.label}
                    </strong>
                    <span className="text-slate-600">•</span>
                    <span className="text-emerald-400">
                      +{getQuestHpHeal(quest.difficulty, maxHp)} HP
                    </span>
                  </div>

                  {isLocked ? (
                    <div className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-950/90 border-2 border-emerald-500 text-emerald-300 font-pixel text-[9px]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {quest.frequency === "daily"
                        ? "CLEARED TODAY"
                        : "CLEARED THIS WEEK"}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onCompleteQuest(quest)}
                      className="pixel-btn w-full sm:w-auto bg-cyan-400 text-[#0c0e1a] px-4 py-2.5 sm:py-2 font-pixel text-[10px] cursor-pointer text-center"
                    >
                      COMPLETE QUEST
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
