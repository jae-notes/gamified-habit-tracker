"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Plus,
  Scroll,
  ScrollText,
  Settings,
  Shield,
  Skull,
  Sparkles,
  X,
} from "lucide-react";
import { AdventureLog } from "./AdventureLog";
import { AscensionModal } from "./AscensionModal";
import { HeroDashboard, type PreviewOverrides } from "./HeroDashboard";
import { LevelUpModal } from "./LevelUpModal";
import { OnboardingModal } from "./OnboardingModal";
import { MiniPixelAvatar } from "./PixelHeroCard";
import { QuestBoard } from "./QuestBoard";
import { QuestModal, type QuestFormValues } from "./QuestModal";
import { SettingsSheet } from "./SettingsSheet";
import { VerifyQuestModal } from "./VerifyQuestModal";
import {
  getDominantStat,
  getHpPercent,
  getHpStatus,
  xpForNextLevel,
} from "@/lib/rpg";
import type {
  AppStateResponse,
  Hero,
  LevelUpInfo,
  OnboardingApiResponse,
  Quest,
  QuestDraft,
  QuestLog,
  VerifyQuestApiResponse,
} from "@/lib/types";

type MobileTab = "quests" | "hero" | "log";

interface HabitTrackerAppProps {
  initialState: AppStateResponse;
}

export function HabitTrackerApp({ initialState }: HabitTrackerAppProps) {
  const [hero, setHero] = useState<Hero>(initialState.hero);
  const [quests, setQuests] = useState<Quest[]>(initialState.quests);
  const [logs, setLogs] = useState<QuestLog[]>(initialState.logs);
  const [config] = useState(initialState.config);
  const [penaltyBanner, setPenaltyBanner] = useState(
    initialState.missedDayPenalty ?? null
  );
  const [guildWelcomeBanner, setGuildWelcomeBanner] = useState<{
    guildTitle: string;
    message: string;
  } | null>(null);

  // 3-State HP banners & recovery toast
  const [lowHpWarningDismissed, setLowHpWarningDismissed] = useState(false);
  const [recoveredToast, setRecoveredToast] = useState(false);

  // Mobile 3-tab state (defaults to Quests for instant 1-second daily launch)
  const [activeTab, setActiveTab] = useState<MobileTab>("quests");

  // Settings & Dev Preview controls (housed inside ⚙️ SettingsSheet)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preview, setPreview] = useState<PreviewOverrides>({
    active: false,
    level: initialState.hero.level,
    dominantStat: getDominantStat(initialState.hero),
    streak: initialState.hero.streak,
    hpPct: null,
  });
  const [mockGmMode, setMockGmMode] = useState<boolean>(
    !initialState.config.hasGeminiApiKey
  );
  const [allowRepeat, setAllowRepeat] = useState<boolean>(false);

  // Onboarding modal auto-launches on first visit when onboardingCompleted === false
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(
    !initialState.hero.onboardingCompleted
  );

  // Modals
  const [questModalOpen, setQuestModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [verifyingQuest, setVerifyingQuest] = useState<Quest | null>(null);
  const [pendingLevelUp, setPendingLevelUp] = useState<LevelUpInfo | null>(
    null
  );
  const [levelUpInfo, setLevelUpInfo] = useState<LevelUpInfo | null>(null);
  const [ascensionOpen, setAscensionOpen] = useState(false);
  const [ascensionIsPreview, setAscensionIsPreview] = useState(false);

  // One-time Secret Ascension check on mount if hero is already >= Lv 100 and hasn't seen it
  useEffect(() => {
    if (hero.level >= 100 && !hero.ascendedSeen) {
      setAscensionIsPreview(false);
      setAscensionOpen(true);
    }
  }, [hero.level, hero.ascendedSeen]);

  const displayLevel = preview.active ? preview.level : hero.level;
  const effectiveHp =
    preview.active && preview.hpPct !== null
      ? Math.round((hero.maxHp * preview.hpPct) / 100)
      : hero.hp;
  const hpPercent = getHpPercent(effectiveHp, hero.maxHp);
  const hpStatus = getHpStatus(effectiveHp, hero.maxHp);
  const isFatigued = hpStatus === "fatigued";
  const isExhausted = hpStatus === "exhausted";

  const nextLevelXp = xpForNextLevel(hero.level);
  const xpPercent = Math.min(
    100,
    Math.max(0, Math.round((hero.currentXp / nextLevelXp) * 100))
  );
  const remainingQuests = quests.filter((q) => !q.completedThisPeriod).length;
  const verifiedLogsCount = logs.filter((l) => l.verified).length;

  async function refreshState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as AppStateResponse;
    setHero(data.hero);
    setQuests(data.quests);
    setLogs(data.logs);
  }

  async function handleRenameHero(newName: string) {
    const res = await fetch("/api/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (res.ok) {
      const data = (await res.json()) as { hero: Hero };
      setHero(data.hero);
    }
  }

  async function handleCloseAscension() {
    setAscensionOpen(false);
    if (!ascensionIsPreview && hero.level >= 100 && !hero.ascendedSeen) {
      const res = await fetch("/api/state", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ascendedSeen: true }),
      });
      if (res.ok) {
        const data = (await res.json()) as { hero: Hero };
        setHero(data.hero);
      } else {
        setHero((prev) => ({ ...prev, ascendedSeen: true }));
      }
    }
    setAscensionIsPreview(false);
  }

  async function handleSaveQuest(values: QuestFormValues, editingId?: number) {
    const url = editingId ? `/api/quests/${editingId}` : "/api/quests";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || "Could not save quest.");
    }
    await refreshState();
  }

  async function handleBatchSaveQuests(drafts: QuestDraft[]) {
    const res = await fetch("/api/quests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quests: drafts }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || "Could not add selected quests.");
    }
    await refreshState();
  }

  async function handleDeleteQuest(quest: Quest) {
    const res = await fetch(`/api/quests/${quest.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setQuests((prev) => prev.filter((q) => q.id !== quest.id));
    }
  }

  function handleOnboardingCompleted(response: OnboardingApiResponse) {
    setHero(response.state.hero);
    setQuests(response.state.quests);
    setLogs(response.state.logs);
    setOnboardingOpen(false);
    setActiveTab("quests");
    setGuildWelcomeBanner({
      guildTitle: response.guildTitle,
      message: response.gmWelcome,
    });
  }

  function handleVerifiedResponse(response: VerifyQuestApiResponse) {
    const wasPreviewingExhausted =
      preview.active && preview.hpPct !== null && preview.hpPct <= 20;

    setHero(response.hero);
    setQuests(response.quests);
    setLogs(response.logs);

    if (
      response.result.verified &&
      (response.recoveredFromExhaustion || wasPreviewingExhausted)
    ) {
      if (wasPreviewingExhausted) {
        setPreview((prev) => ({
          ...prev,
          hpPct: null,
          active:
            prev.level !== response.hero.level ||
            prev.dominantStat !== getDominantStat(response.hero) ||
            prev.streak !== response.hero.streak,
        }));
      }
      setRecoveredToast(true);
    }

    if (response.levelUp) {
      setPendingLevelUp(response.levelUp);
    }
  }

  function handleCloseVerifyModal() {
    setVerifyingQuest(null);
    if (pendingLevelUp) {
      if (pendingLevelUp.secretAscensionUnlocked) {
        setAscensionIsPreview(false);
        setAscensionOpen(true);
      } else {
        setLevelUpInfo(pendingLevelUp);
      }
      setPendingLevelUp(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Slim Single-Row Sticky Top HUD */}
      <header className="sticky top-0 z-30 border-b-[3px] border-[#36416b] bg-[#0b0e17]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-6xl px-2.5 sm:px-4 h-14 flex items-center justify-between gap-2">
          {/* Left: Mini Pixel Hero Icon + Name/Level + Compact Inline HP/XP Micro-bars */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setActiveTab("hero")}
              className="shrink-0 cursor-pointer"
              title="View Hero Card"
              aria-label="View Hero Card"
            >
              <MiniPixelAvatar
                level={displayLevel}
                hpStatus={hpStatus}
                size={34}
              />
            </button>

            <div className="min-w-0 flex-1 max-w-[260px] sm:max-w-[320px] flex flex-col gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <span className="font-pixel text-[9px] sm:text-[10px] text-white truncate">
                  {hero.name}
                </span>
                <span className="shrink-0 px-1 py-0.5 bg-amber-950/90 border border-amber-400/80 text-amber-300 font-pixel text-[7px] sm:text-[8px]">
                  LV.{hero.level}
                </span>
                {mockGmMode && (
                  <span
                    className="shrink-0 px-1 py-0.5 bg-fuchsia-950/90 border border-fuchsia-400/70 text-fuchsia-200 font-pixel text-[7px]"
                    title="Mock Game Master Mode active — open Settings (⚙️) for details"
                  >
                    MOCK
                  </span>
                )}
                {preview.active && (
                  <span className="shrink-0 px-1 py-0.5 bg-cyan-950/90 border border-cyan-400/70 text-cyan-200 font-pixel text-[7px]">
                    PRV
                  </span>
                )}
              </div>

              {/* Compact Inline HP & XP Micro-bars */}
              <div className="grid grid-cols-2 gap-2 items-center">
                <div
                  className="flex items-center gap-1"
                  title={`HP ${effectiveHp}/${hero.maxHp} (${hpStatus.toUpperCase()})`}
                >
                  <span
                    className={`text-[8px] font-pixel ${
                      isFatigued
                        ? "text-amber-300"
                        : isExhausted
                          ? "text-rose-300"
                          : "text-rose-400"
                    }`}
                  >
                    HP
                  </span>
                  <div
                    className={`h-1.5 flex-1 bg-[#14182b] border border-[#2d3659] overflow-hidden ${
                      isExhausted
                        ? "animate-hp-danger-pulse"
                        : isFatigued
                          ? "animate-hp-warning-pulse"
                          : ""
                    }`}
                  >
                    <div
                      className={`h-full transition-all duration-300 ${
                        isFatigued ? "bg-amber-400" : "bg-rose-500"
                      }`}
                      style={{ width: `${hpPercent}%` }}
                    />
                  </div>
                </div>
                <div
                  className="flex items-center gap-1"
                  title={`XP ${hero.currentXp}/${nextLevelXp}`}
                >
                  <span className="text-[8px] font-pixel text-cyan-300">
                    XP
                  </span>
                  <div className="h-1.5 flex-1 bg-[#14182b] border border-[#2d3659] overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-300"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Desktop App Title + Streak Flame Badge + Settings Gear */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden lg:inline-block font-pixel text-[10px] text-amber-300/90 tracking-widest mr-2">
              PIXEL QUEST
            </span>

            <div
              className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 border-2 font-pixel text-[8px] sm:text-[9px] ${
                isExhausted
                  ? "bg-rose-950/90 border-rose-500 text-rose-200"
                  : hero.streak >= 3
                    ? "bg-amber-950/90 border-amber-400 text-amber-300"
                    : "bg-[#14182b] border-[#36416b] text-slate-300"
              }`}
              title={
                isExhausted
                  ? `${hero.streak}-day streak (PAUSED while EXHAUSTED)`
                  : `${hero.streak}-day active streak`
              }
            >
              <Flame
                className={`h-3 w-3 ${
                  isExhausted
                    ? "text-rose-400"
                    : hero.streak >= 3
                      ? "text-amber-400 fill-amber-400"
                      : "text-slate-400"
                }`}
              />
              <span>{hero.streak}D</span>
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className={`p-2 border-2 transition-colors cursor-pointer ${
                settingsOpen || preview.active
                  ? "bg-fuchsia-950 border-fuchsia-400 text-fuchsia-200"
                  : "bg-[#14182b] border-[#36416b] text-slate-200 hover:border-amber-400 hover:text-amber-300"
              }`}
              aria-label="Open Settings and Dev Preview"
              title="Settings & Dev Preview"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 sm:px-4 pt-4 pb-24 lg:pb-8">
        {/* Recovered from Exhaustion Toast */}
        {recoveredToast && (
          <div className="pixel-panel mb-4 p-3 border-emerald-400 bg-emerald-950/85 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="font-pixel text-[9px] text-emerald-300 mr-1.5">
                  RECOVERED FROM EXHAUSTION!
                </strong>
                HP restored above 20% — your active streak XP multiplier is back
                online!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRecoveredToast(false)}
              className="p-1 text-emerald-300 hover:text-white cursor-pointer"
              aria-label="Dismiss recovery toast"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Newly Forged Guild Crest Welcome Banner */}
        {guildWelcomeBanner && (
          <div className="pixel-panel mb-4 p-3.5 border-amber-400/80 bg-[#17162e] flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-200">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-pixel text-[9px] text-amber-300">
                  GUILD TITLE EARNED: {guildWelcomeBanner.guildTitle}
                </p>
                <p className="mt-1 text-slate-300 leading-relaxed">
                  {guildWelcomeBanner.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setGuildWelcomeBanner(null)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss welcome banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Missed Day Penalty Alert */}
        {penaltyBanner && (
          <div className="pixel-panel mb-4 p-3 border-rose-500 bg-rose-950/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-rose-100">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
              <span>
                You missed {penaltyBanner.missedDays}{" "}
                {penaltyBanner.missedDays === 1 ? "day" : "days"}! Took{" "}
                <strong>-{penaltyBanner.hpLost} HP</strong> (20% max HP/day).
                Your streak count is intact — clear a quest to recover!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPenaltyBanner(null)}
              className="p-1 text-rose-300 hover:text-white cursor-pointer"
              aria-label="Dismiss penalty alert"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Responsive Grid: Mobile switches by 3 tabs; Desktop (lg:) shows 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (Desktop) / "Hero" Tab (Mobile) */}
          <div
            className={`${
              activeTab === "hero" ? "block" : "hidden"
            } lg:block lg:col-span-4 lg:sticky lg:top-20`}
          >
            <HeroDashboard
              hero={hero}
              preview={preview}
              onRenameHero={handleRenameHero}
            />
          </div>

          {/* Right Column (Desktop) / "Quests" & "Log" Tabs (Mobile) */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div
              className={`${
                activeTab === "quests" ? "flex" : "hidden lg:flex"
              } flex-col gap-3`}
            >
              {/* 1-Day Advance Warning Banner (Fatigued: 21%–40% HP, dismissible for session) */}
              {isFatigued && !lowHpWarningDismissed && (
                <div
                  role="alert"
                  className="pixel-panel p-3 border-amber-400 bg-amber-950/70 flex items-start justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2 text-xs text-amber-100 leading-relaxed">
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-amber-300">
                        LOW HP WARNING ({effectiveHp}/{hero.maxHp})
                      </strong>{" "}
                      — Clear 1 quest today to recover. Missing tomorrow will
                      trigger <strong>EXHAUSTED</strong>.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLowHpWarningDismissed(true)}
                    className="p-1 text-amber-300 hover:text-white shrink-0 cursor-pointer"
                    aria-label="Dismiss low HP warning"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Exhausted Debuff Banner (<= 20% HP) */}
              {isExhausted && (
                <div
                  role="alert"
                  className="pixel-panel p-3 border-rose-500 bg-rose-950/75 flex items-start gap-2 text-xs text-rose-100 leading-relaxed"
                >
                  <Skull className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-rose-300">
                      EXHAUSTED ({effectiveHp}/{hero.maxHp} HP)
                    </strong>{" "}
                    — Streak XP bonus is <strong>PAUSED (1.0x)</strong>. Clear
                    any verified quest to heal above 20% and restore your streak
                    multiplier!
                  </span>
                </div>
              )}

              <QuestBoard
                quests={quests}
                streak={hero.streak}
                maxHp={hero.maxHp}
                hpStatus={hpStatus}
                allowRepeat={allowRepeat}
                onNewQuest={() => {
                  setEditingQuest(null);
                  setQuestModalOpen(true);
                }}
                onEditQuest={(quest) => {
                  setEditingQuest(quest);
                  setQuestModalOpen(true);
                }}
                onDeleteQuest={handleDeleteQuest}
                onCompleteQuest={(quest) => setVerifyingQuest(quest)}
              />
            </div>

            <div className={activeTab === "log" ? "block" : "hidden lg:block"}>
              <div className="lg:hidden">
                <AdventureLog logs={logs} standalone />
              </div>
              <div className="hidden lg:block">
                <AdventureLog logs={logs} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Floating '+' Action Button (FAB) on Quests Tab */}
      {activeTab === "quests" && (
        <button
          type="button"
          onClick={() => {
            setEditingQuest(null);
            setQuestModalOpen(true);
          }}
          aria-label="Create New Quest"
          className="lg:hidden fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 h-14 w-14 flex items-center justify-center bg-amber-400 text-[#0b0e17] border-[3px] border-amber-100 shadow-[4px_4px_0_0_#05060c] active:translate-x-[2px] active:translate-y-[2px] cursor-pointer"
        >
          <Plus className="h-7 w-7 stroke-[3]" />
        </button>
      )}

      {/* Mobile Fixed Bottom 3-Tab Navigation Bar (< lg) */}
      <nav
        aria-label="Primary Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0b0e17]/95 backdrop-blur-md border-t-[3px] border-[#36416b] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-16">
          <button
            type="button"
            onClick={() => setActiveTab("quests")}
            className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === "quests"
                ? "text-amber-300 bg-[#151a30]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="relative">
              <ScrollText className="h-5 w-5" />
              {remainingQuests > 0 && (
                <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 bg-cyan-400 text-[#0b0e17] font-pixel text-[8px] flex items-center justify-center">
                  {remainingQuests}
                </span>
              )}
            </div>
            <span className="font-pixel text-[8px]">QUESTS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("hero")}
            className={`flex flex-col items-center justify-center gap-1 border-x border-[#232b4a] transition-colors cursor-pointer ${
              activeTab === "hero"
                ? "text-amber-300 bg-[#151a30]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Shield className="h-5 w-5" />
            <span className="font-pixel text-[8px]">HERO</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("log")}
            className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === "log"
                ? "text-amber-300 bg-[#151a30]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="relative">
              <Scroll className="h-5 w-5" />
              {verifiedLogsCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 bg-purple-500 text-white font-pixel text-[8px] flex items-center justify-center">
                  {verifiedLogsCount}
                </span>
              )}
            </div>
            <span className="font-pixel text-[8px]">LOG</span>
          </button>
        </div>
      </nav>

      {/* Settings & Dev Preview Sheet */}
      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        hero={hero}
        config={config}
        preview={preview}
        onChangePreview={(next) => {
          setPreview(next);
          // Re-enable warning banner whenever user selects Fatigued 35% preview
          if (next.hpPct !== null && next.hpPct > 20 && next.hpPct <= 40) {
            setLowHpWarningDismissed(false);
          }
          // Only jump to Hero tab on tier/weapon changes (not HP preview so user can inspect Quests banner too)
          const visualTierChanged =
            next.level !== preview.level ||
            next.dominantStat !== preview.dominantStat ||
            next.streak !== preview.streak;
          if (next.active && visualTierChanged) {
            setActiveTab("hero");
          }
        }}
        onResetPreview={() =>
          setPreview({
            active: false,
            level: hero.level,
            dominantStat: getDominantStat(hero),
            streak: hero.streak,
            hpPct: null,
          })
        }
        onPreviewAscensionModal={() => {
          setAscensionIsPreview(true);
          setAscensionOpen(true);
        }}
        onOpenOnboardingReroll={() => setOnboardingOpen(true)}
        mockGmMode={mockGmMode}
        onToggleMockGm={setMockGmMode}
        allowRepeat={allowRepeat}
        onToggleAllowRepeat={setAllowRepeat}
      />

      {/* 30-Second Guild Registration Onboarding */}
      <OnboardingModal
        open={onboardingOpen}
        hero={hero}
        isReroll={hero.onboardingCompleted}
        mockGmMode={mockGmMode}
        onClose={
          hero.onboardingCompleted ? () => setOnboardingOpen(false) : undefined
        }
        onCompleted={handleOnboardingCompleted}
      />

      {/* Upgraded Forge New Quest Modal (GM Appraise + From Resource AI) */}
      <QuestModal
        open={questModalOpen}
        editingQuest={editingQuest}
        mockGmMode={mockGmMode}
        onClose={() => {
          setQuestModalOpen(false);
          setEditingQuest(null);
        }}
        onSubmit={handleSaveQuest}
        onBatchSubmit={handleBatchSaveQuests}
      />

      <VerifyQuestModal
        quest={verifyingQuest}
        mockGmMode={mockGmMode}
        allowRepeat={allowRepeat}
        onClose={handleCloseVerifyModal}
        onVerifiedResponse={handleVerifiedResponse}
      />

      <LevelUpModal
        levelUp={levelUpInfo}
        hero={hero}
        onClose={() => setLevelUpInfo(null)}
      />

      <AscensionModal
        open={ascensionOpen}
        hero={hero}
        isPreview={ascensionIsPreview}
        onClose={handleCloseAscension}
      />
    </div>
  );
}
