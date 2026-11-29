"use client";

import React from "react";
import { ArrowRight, Crown, Heart, Sparkles } from "lucide-react";
import { PixelHeroCard } from "./PixelHeroCard";
import { getDominantStat, TIER_CONFIG } from "@/lib/rpg";
import type { Hero, LevelUpInfo } from "@/lib/types";

interface LevelUpModalProps {
  levelUp: LevelUpInfo | null;
  hero: Hero;
  onClose: () => void;
}

export function LevelUpModal({ levelUp, hero, onClose }: LevelUpModalProps) {
  if (!levelUp) return null;

  const newTierMeta = TIER_CONFIG[levelUp.newTier];
  const dominantStat = getDominantStat(hero);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
    >
      <div className="pixel-panel w-full max-w-md border-amber-400 p-5 sm:p-6 flex flex-col items-center text-center gap-4 shadow-[0_0_40px_rgba(250,204,21,0.35)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-950/90 border-2 border-amber-400 text-amber-300 font-pixel text-[10px]">
          <Crown className="h-4 w-4 text-amber-400" />
          LEVEL UP!
        </div>

        <h2
          id="level-up-title"
          className="font-pixel text-base sm:text-lg text-white flex items-center justify-center gap-3"
        >
          <span className="text-slate-400">LV.{levelUp.oldLevel}</span>
          <ArrowRight className="h-5 w-5 text-amber-400" />
          <span className="text-amber-300">LV.{levelUp.newLevel}</span>
        </h2>

        {levelUp.tierChanged && (
          <div className="w-full p-2.5 bg-fuchsia-950/80 border-2 border-fuchsia-400 text-fuchsia-200 text-xs flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
            <span>
              <strong>NEW TIER UNLOCKED:</strong> {newTierMeta.title} —{" "}
              {newTierMeta.realm}!
            </span>
          </div>
        )}

        <div className="w-48">
          <PixelHeroCard
            name={hero.name}
            guildTitle={hero.guildTitle}
            level={hero.level}
            streak={hero.streak}
            dominantStat={dominantStat}
          />
        </div>

        <div className="w-full pixel-panel-inset p-3 flex items-center justify-around text-xs">
          <div className="flex items-center gap-1.5 text-emerald-300">
            <Heart className="h-4 w-4 fill-emerald-400 text-emerald-400" />
            <span>Full Heal! Max HP: {levelUp.newMaxHp}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn w-full bg-amber-400 text-[#0c0e1a] py-2.5 font-pixel text-[10px] cursor-pointer"
        >
          CONTINUE ADVENTURE
        </button>
      </div>
    </div>
  );
}
