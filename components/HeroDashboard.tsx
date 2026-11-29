"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Flame,
  Heart,
  Pencil,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { PixelHeroCard } from "./PixelHeroCard";
import {
  getDominantStat,
  getEffectiveStreakMultiplier,
  getHpPercent,
  getHpStatus,
  getLevelTier,
  getStreakMultiplier,
  STAT_CONFIG,
  TIER_CONFIG,
  xpForNextLevel,
} from "@/lib/rpg";
import type { Hero, StatType } from "@/lib/types";

export interface PreviewOverrides {
  active: boolean;
  level: number;
  dominantStat: StatType;
  streak: number;
  /** Optional HP percentage override for Dev Preview (100 | 35 | 15), null uses live HP */
  hpPct: number | null;
}

interface HeroDashboardProps {
  hero: Hero;
  preview: PreviewOverrides;
  onRenameHero: (newName: string) => Promise<void>;
}

const STAT_ICONS: Record<StatType, React.ReactNode> = {
  STR: <Sword className="h-3.5 w-3.5 text-rose-400" />,
  INT: <Wand2 className="h-3.5 w-3.5 text-sky-400" />,
  WIS: <Sparkles className="h-3.5 w-3.5 text-purple-400" />,
  VIT: <Shield className="h-3.5 w-3.5 text-emerald-400" />,
};

export function HeroDashboard({
  hero,
  preview,
  onRenameHero,
}: HeroDashboardProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(hero.name);
  const [savingName, setSavingName] = useState(false);

  const liveDominantStat = getDominantStat(hero);
  const displayLevel = preview.active ? preview.level : hero.level;
  const displayStreak = preview.active ? preview.streak : hero.streak;
  const displayDominantStat = preview.active
    ? preview.dominantStat
    : liveDominantStat;

  const effectiveHp =
    preview.active && preview.hpPct !== null
      ? Math.round((hero.maxHp * preview.hpPct) / 100)
      : hero.hp;
  const hpPercent = getHpPercent(effectiveHp, hero.maxHp);
  const hpStatus = getHpStatus(effectiveHp, hero.maxHp);
  const isExhausted = hpStatus === "exhausted";
  const isFatigued = hpStatus === "fatigued";

  const tier = getLevelTier(displayLevel);
  const tierMeta = TIER_CONFIG[tier];
  const nextLevelXp = xpForNextLevel(hero.level);
  const xpPercent = Math.min(
    100,
    Math.max(0, Math.round((hero.currentXp / nextLevelXp) * 100))
  );

  const baseStreakMult = getStreakMultiplier(hero.streak);
  const effectiveStreakMult = getEffectiveStreakMultiplier(
    hero.streak,
    effectiveHp,
    hero.maxHp
  );

  const statValues: Record<StatType, number> = {
    STR: hero.str,
    INT: hero.int,
    WIS: hero.wis,
    VIT: hero.vit,
  };
  const maxStat = Math.max(20, hero.str, hero.int, hero.wis, hero.vit);

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (!draftName.trim()) return;
    setSavingName(true);
    try {
      await onRenameHero(draftName.trim());
      setEditingName(false);
    } finally {
      setSavingName(false);
    }
  }

  return (
    <aside className="flex flex-col gap-4">
      {/* Hero Card Panel */}
      <div className="pixel-panel p-4 flex flex-col gap-4">
        {/* Hero Name, Guild Title & Level Header */}
        <div className="flex items-start justify-between gap-2">
          {editingName ? (
            <form
              onSubmit={handleSaveName}
              className="flex items-center gap-1.5 w-full"
            >
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={28}
                autoFocus
                className="pixel-panel-inset px-2 py-1 text-xs text-white w-full focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={savingName}
                className="p-1.5 bg-emerald-600 text-white border border-emerald-300 hover:bg-emerald-500"
                title="Save hero name"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftName(hero.name);
                  setEditingName(false);
                }}
                className="p-1.5 bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700"
                title="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-pixel text-xs text-white truncate">
                    {hero.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(hero.name);
                      setEditingName(true);
                    }}
                    className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                    title="Rename Hero"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-xs font-semibold text-amber-300 mt-1">
                  {hero.guildTitle}
                </p>
                {hero.occupation && (
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {hero.occupation} · {hero.dailyTimeBudget}/day
                  </p>
                )}
              </div>
              <div
                className="shrink-0 px-2.5 py-1 border-2 bg-[#0c0e1a] font-pixel text-[10px]"
                style={{
                  borderColor: tierMeta.accentColor,
                  color: tierMeta.accentColor,
                }}
              >
                LV.{hero.level}
              </div>
            </>
          )}
        </div>

        {/* Strict 3:4 Procedural Pixel Hero Card */}
        <div className="mx-auto w-full max-w-[300px]">
          <PixelHeroCard
            name={hero.name}
            guildTitle={hero.guildTitle}
            level={displayLevel}
            streak={displayStreak}
            dominantStat={displayDominantStat}
            hpStatus={hpStatus}
            isPreview={preview.active}
          />
        </div>

        {/* HP & XP Progress Bars */}
        <div className="flex flex-col gap-3">
          {/* HP Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1 gap-2">
              <span className="flex items-center gap-1.5 font-pixel text-[9px] text-rose-400">
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                HP
                {isFatigued && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-950 border border-amber-400 text-amber-300 text-[7px]">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    FATIGUED
                  </span>
                )}
                {isExhausted && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-rose-950 border border-rose-400 text-rose-200 text-[7px] animate-exhausted-badge">
                    <Skull className="h-2.5 w-2.5" />
                    EXHAUSTED
                  </span>
                )}
              </span>
              <span className="font-mono text-xs text-slate-200">
                {effectiveHp} / {hero.maxHp} ({hpPercent}%)
              </span>
            </div>
            <div
              className={`h-4 w-full pixel-panel-inset p-0.5 relative overflow-hidden ${
                isExhausted
                  ? "animate-hp-danger-pulse"
                  : isFatigued
                    ? "animate-hp-warning-pulse"
                    : ""
              }`}
            >
              <div
                className={`h-full transition-all duration-300 ${
                  isExhausted
                    ? "bg-gradient-to-r from-rose-800 to-rose-500"
                    : isFatigued
                      ? "bg-gradient-to-r from-amber-600 to-amber-400"
                      : "bg-gradient-to-r from-rose-600 to-rose-400"
                }`}
                style={{ width: `${hpPercent}%` }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent, transparent 10px, #05060c 10px, #05060c 12px)",
                }}
              />
            </div>
          </div>

          {/* XP Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-pixel text-[9px] text-cyan-300">
                <Zap className="h-3.5 w-3.5 fill-cyan-400 text-cyan-400" />
                XP
              </span>
              <span className="font-mono text-xs text-slate-200">
                {hero.currentXp} / {nextLevelXp} ({xpPercent}%)
              </span>
            </div>
            <div className="h-4 w-full pixel-panel-inset p-0.5 relative overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-sky-300 transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent, transparent 10px, #05060c 10px, #05060c 12px)",
                }}
              />
            </div>
            <p className="mt-1 text-[10px] text-slate-400 flex justify-between">
              <span>Total XP: {hero.totalXp.toLocaleString()}</span>
              <span>
                Next Lv: {Math.max(0, nextLevelXp - hero.currentXp)} XP
              </span>
            </p>
          </div>
        </div>

        {/* Streak Multiplier Banner (reflects PAUSED (EXHAUSTED) without wiping streak) */}
        <div
          className={`pixel-panel-inset px-3 py-2.5 flex items-center justify-between gap-2 ${
            isExhausted
              ? "border-rose-500/80 bg-rose-950/25"
              : hero.streak >= 3
                ? "border-amber-500/70"
                : ""
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Flame
              className={`h-5 w-5 shrink-0 ${
                isExhausted
                  ? "text-slate-500"
                  : hero.streak >= 3
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <p
                className={`font-pixel text-[9px] ${
                  isExhausted ? "text-rose-300" : "text-amber-300"
                }`}
              >
                {hero.streak}-DAY STREAK
              </p>
              {isExhausted ? (
                <p className="text-[10px] font-semibold text-rose-300 mt-0.5">
                  PAUSED (EXHAUSTED) — Clear 1 quest to restore!
                </p>
              ) : (
                <p className="text-[11px] text-slate-400">
                  {hero.streak >= 3
                    ? "Aura Active! +10% XP/day"
                    : "Reach 3 days for Aura Frame"}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-0.5">
            <div
              className={`px-2 py-1 border font-pixel text-[10px] ${
                isExhausted
                  ? "bg-rose-950/90 border-rose-500 text-rose-200"
                  : "bg-amber-950/90 border-amber-400 text-amber-300"
              }`}
            >
              {effectiveStreakMult.toFixed(1)}x XP
            </div>
            {isExhausted && baseStreakMult > 1 && (
              <span className="text-[9px] font-mono text-slate-400 line-through">
                {baseStreakMult.toFixed(1)}x
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hero Attributes Panel */}
      <div className="pixel-panel p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-pixel text-[10px] text-slate-200 tracking-wider">
            ATTRIBUTES
          </h3>
          <span className="text-[11px] text-slate-400">
            Weapon:{" "}
            <strong style={{ color: STAT_CONFIG[liveDominantStat].color }}>
              {STAT_CONFIG[liveDominantStat].weaponName}
            </strong>
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {(["STR", "INT", "WIS", "VIT"] as StatType[]).map((stat) => {
            const meta = STAT_CONFIG[stat];
            const val = statValues[stat];
            const pct = Math.min(100, Math.round((val / maxStat) * 100));
            const isDominant = stat === liveDominantStat;

            return (
              <div key={stat} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5">
                    {STAT_ICONS[stat]}
                    <span
                      className="font-pixel text-[9px]"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {meta.fullName}
                    </span>
                    {isDominant && (
                      <span className="px-1.5 py-0.5 text-[9px] bg-amber-950/80 border border-amber-400/60 text-amber-300 font-pixel">
                        MAIN
                      </span>
                    )}
                  </span>
                  <span className="font-pixel text-[10px] text-white">
                    {val}
                  </span>
                </div>
                <div className="h-2.5 w-full pixel-panel-inset p-[2px]">
                  <div
                    className={`h-full ${meta.bgBar} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
