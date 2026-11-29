"use client";

import React from "react";
import {
  Compass,
  Database,
  Flame,
  Heart,
  RotateCcw,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { STAT_CONFIG } from "@/lib/rpg";
import type { AppConfigFlags, Hero, StatType } from "@/lib/types";
import type { PreviewOverrides } from "./HeroDashboard";

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  hero: Hero;
  config: AppConfigFlags;
  preview: PreviewOverrides;
  onChangePreview: (next: PreviewOverrides) => void;
  onResetPreview: () => void;
  onPreviewAscensionModal: () => void;
  onOpenOnboardingReroll: () => void;
  mockGmMode: boolean;
  onToggleMockGm: (enabled: boolean) => void;
  allowRepeat: boolean;
  onToggleAllowRepeat: (enabled: boolean) => void;
}

const TIER_PRESETS = [
  { level: 1, label: "Lv.1 Novice", sub: "Campfire · Cloth", secret: false },
  {
    level: 10,
    label: "Lv.10 Adventurer",
    sub: "Forest · Cloak",
    secret: false,
  },
  {
    level: 20,
    label: "Lv.20 Vanguard",
    sub: "Fortress · Steel",
    secret: false,
  },
  {
    level: 30,
    label: "Lv.30 Champion",
    sub: "Ruins · Runes",
    secret: false,
  },
  {
    level: 40,
    label: "Lv.40 Sovereign",
    sub: "Storm Peak · Gold",
    secret: false,
  },
  {
    level: 50,
    label: "Lv.50 Legend",
    sub: "Citadel · MAX TIER",
    secret: false,
  },
  { level: 100, label: "???", sub: "Unknown Signal", secret: true },
];

const HP_STATE_PRESETS: Array<{
  hpPct: number;
  label: string;
  sub: string;
  activeClass: string;
}> = [
  {
    hpPct: 100,
    label: "Healthy 100%",
    sub: "Full Streak",
    activeClass: "bg-emerald-950/90 border-emerald-400 text-emerald-200",
  },
  {
    hpPct: 35,
    label: "1-Day Warning 35%",
    sub: "Fatigued",
    activeClass: "bg-amber-950/90 border-amber-400 text-amber-200",
  },
  {
    hpPct: 15,
    label: "Exhausted 15%",
    sub: "1.0x Paused",
    activeClass: "bg-rose-950/90 border-rose-400 text-rose-200",
  },
];

export function SettingsSheet({
  open,
  onClose,
  hero,
  config,
  preview,
  onChangePreview,
  onResetPreview,
  onPreviewAscensionModal,
  onOpenOnboardingReroll,
  mockGmMode,
  onToggleMockGm,
  allowRepeat,
  onToggleAllowRepeat,
}: SettingsSheetProps) {
  if (!open) return null;

  const previewingSecret = preview.active && preview.level >= 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-panel w-full sm:max-w-lg max-h-[88vh] overflow-y-auto p-4 sm:p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 flex flex-col gap-4 border-b-0 sm:border-b-[3px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#2a3356] pb-3">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-amber-400" />
            <h2
              id="settings-sheet-title"
              className="font-pixel text-[11px] text-amber-300"
            >
              SYSTEM &amp; DEV PREVIEW
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {preview.active && (
              <button
                type="button"
                onClick={onResetPreview}
                className="inline-flex items-center gap-1 px-2 py-1 text-[9px] font-pixel bg-slate-800 border border-slate-500 text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                LIVE HERO
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close Settings"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Guild Identity & Re-Roll Class */}
        <div className="flex flex-col gap-2">
          <span className="font-pixel text-[9px] text-slate-400">
            GUILD REGISTRATION
          </span>
          <div className="pixel-panel-inset p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-amber-300">
                {hero.guildTitle}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {hero.occupation || "Unregistered"} · {hero.dailyTimeBudget}
                /day
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOnboardingReroll();
              }}
              className="shrink-0 pixel-btn w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-amber-400 text-[#0b0e17] px-3 py-2 font-pixel text-[8px] cursor-pointer"
            >
              <Compass className="h-3 w-3" />
              Re-Roll Class &amp; Goals
            </button>
          </div>
        </div>

        {/* System Status & Gameplay Toggles */}
        <div className="flex flex-col gap-2.5">
          <span className="font-pixel text-[9px] text-slate-400">
            ENGINE &amp; STORAGE
          </span>

          <div className="pixel-panel-inset p-3 flex flex-col gap-3 text-xs">
            {/* DB Indicator */}
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-300">
                <Database className="h-3.5 w-3.5 text-cyan-400" />
                Storage Engine
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-mono border ${
                  config.storageMode === "neon"
                    ? "bg-emerald-950/90 border-emerald-500/70 text-emerald-300"
                    : "bg-slate-900 border-slate-600 text-slate-300"
                }`}
              >
                {config.storageMode === "neon"
                  ? "NEON CLOUD DB"
                  : "LOCAL DB (.data)"}
              </span>
            </div>

            {/* Mock GM Toggle */}
            <label className="flex items-start justify-between gap-3 cursor-pointer pt-2 border-t border-[#1e2642]">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-100 font-semibold flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                  Mock GM Mode
                </span>
                <span className="text-[11px] text-slate-400">
                  {config.hasGeminiApiKey
                    ? "Simulate AI Game Master locally without calling Gemini."
                    : "GEMINI_API_KEY not configured — deterministic Mock GM active."}
                </span>
              </div>
              <input
                type="checkbox"
                checked={mockGmMode}
                disabled={!config.hasGeminiApiKey}
                onChange={(e) => onToggleMockGm(e.target.checked)}
                className="accent-fuchsia-400 h-4 w-4 mt-0.5 shrink-0 disabled:opacity-60"
              />
            </label>

            {/* Allow Repeat Quests */}
            <label className="flex items-start justify-between gap-3 cursor-pointer pt-2 border-t border-[#1e2642]">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-100 font-semibold">
                  Allow Re-running Completed Quests
                </span>
                <span className="text-[11px] text-slate-400">
                  Bypass daily/weekly clear stamps for faster testing.
                </span>
              </div>
              <input
                type="checkbox"
                checked={allowRepeat}
                onChange={(e) => onToggleAllowRepeat(e.target.checked)}
                className="accent-cyan-400 h-4 w-4 mt-0.5 shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Dev Preview: Level Tiers (6 Visible + 1 Secret ???) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[9px] text-amber-300">
              PREVIEW HERO TIER EVOLUTION
            </span>
            {preview.active && (
              <span className="text-[10px] font-mono text-fuchsia-300">
                Preview Active
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {TIER_PRESETS.map((preset) => {
              const selected =
                preview.active && preview.level === preset.level;
              return (
                <button
                  key={preset.level}
                  type="button"
                  onClick={() =>
                    onChangePreview({
                      ...preview,
                      active: true,
                      level: preset.level,
                    })
                  }
                  className={`px-2.5 py-2 text-left border-2 transition-colors cursor-pointer ${
                    preset.secret
                      ? selected
                        ? "col-span-2 bg-fuchsia-950/90 border-cyan-300 text-fuchsia-200"
                        : "col-span-2 bg-[#0c081a] border-[#382759] text-slate-400 hover:border-fuchsia-400/80 hover:text-fuchsia-200"
                      : selected
                        ? "bg-amber-400/20 border-amber-400 text-amber-200"
                        : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <div className="font-pixel text-[9px] flex items-center justify-between">
                    <span>{preset.label}</span>
                    {preset.secret && (
                      <span className="text-[9px] font-mono opacity-75">
                        {selected ? "LV.100 ASCENDED" : "•••"}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {preset.secret && selected
                      ? "Cosmic Nebula · Prismatic Wings"
                      : preset.sub}
                  </div>
                </button>
              );
            })}
          </div>

          {previewingSecret && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewAscensionModal();
              }}
              className="mt-1 w-full py-2 px-3 bg-fuchsia-950/80 border-2 border-cyan-300 text-cyan-200 font-pixel text-[9px] hover:bg-fuchsia-900/80 cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              TRIGGER SECRET ASCENSION MODAL
            </button>
          )}
        </div>

        {/* Dominant Stat Weapon + Streak Aura */}
        <div className="flex flex-col gap-2">
          <span className="font-pixel text-[9px] text-slate-400">
            PREVIEW WEAPON &amp; AURA
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(["STR", "INT", "WIS", "VIT"] as StatType[]).map((stat) => {
              const meta = STAT_CONFIG[stat];
              const selected =
                preview.active && preview.dominantStat === stat;
              return (
                <button
                  key={stat}
                  type="button"
                  onClick={() =>
                    onChangePreview({
                      ...preview,
                      active: true,
                      dominantStat: stat,
                    })
                  }
                  className={`px-2.5 py-2 text-left border-2 transition-colors cursor-pointer ${
                    selected
                      ? "bg-cyan-400/15 border-cyan-400 text-white"
                      : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <div
                    className="font-pixel text-[9px]"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {meta.weaponName}
                  </div>
                </button>
              );
            })}
          </div>

          <label className="pixel-panel-inset px-3 py-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer mt-1">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              Preview Streak Aura (3d+)
            </span>
            <input
              type="checkbox"
              checked={preview.active ? preview.streak >= 3 : false}
              onChange={(e) =>
                onChangePreview({
                  ...preview,
                  active: true,
                  streak: e.target.checked ? 5 : 0,
                })
              }
              className="accent-amber-400 h-4 w-4"
            />
          </label>
        </div>

        {/* Dev Preview: 3-State HP Tester */}
        <div className="flex flex-col gap-2">
          <span className="font-pixel text-[9px] text-rose-300 flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            PREVIEW HP STATE
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {HP_STATE_PRESETS.map((preset) => {
              const selected =
                preview.active && preview.hpPct === preset.hpPct;
              return (
                <button
                  key={preset.hpPct}
                  type="button"
                  onClick={() =>
                    onChangePreview({
                      ...preview,
                      active: true,
                      hpPct: preset.hpPct,
                    })
                  }
                  className={`px-2 py-2 text-center border-2 transition-colors cursor-pointer ${
                    selected
                      ? preset.activeClass
                      : "bg-[#0e1120] border-[#2a3356] text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <div className="font-pixel text-[8px] leading-snug">
                    {preset.label}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {preset.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
