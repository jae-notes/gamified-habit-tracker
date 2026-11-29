"use client";

import React from "react";
import { Sparkles, Star } from "lucide-react";
import { PixelHeroCard } from "./PixelHeroCard";
import { getDominantStat } from "@/lib/rpg";
import type { Hero } from "@/lib/types";

interface AscensionModalProps {
  open: boolean;
  hero: Hero;
  isPreview?: boolean;
  onClose: () => void;
}

export function AscensionModal({
  open,
  hero,
  isPreview = false,
  onClose,
}: AscensionModalProps) {
  if (!open) return null;

  const dominantStat = getDominantStat(hero);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#04020d]/92 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ascension-modal-title"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#0c0720] border-[3px] border-cyan-300 ascended-card-frame p-5 sm:p-6 flex flex-col items-center text-center gap-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 border-2 font-pixel text-[9px] tracking-wider animate-ascended-badge">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          SECRET ASCENSION UNLOCKED
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
        </div>

        <div>
          <h2
            id="ascension-modal-title"
            className="font-pixel text-sm sm:text-base text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-300 leading-relaxed"
          >
            BEYOND THE LEGEND CAP
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Few mortals ever pass Level 100. The floating citadel dissolves into
            a cosmic nebula as your discipline forges{" "}
            <strong className="text-fuchsia-300">
              Celestial Prismatic Wings
            </strong>
            .
          </p>
        </div>

        <div className="w-52 sm:w-56">
          <PixelHeroCard
            name={hero.name}
            guildTitle={hero.guildTitle}
            level={Math.max(100, hero.level)}
            streak={Math.max(3, hero.streak)}
            dominantStat={dominantStat}
          />
        </div>

        <div className="w-full pixel-panel-inset border-fuchsia-500/60 p-3 flex flex-col gap-1 text-xs">
          <div className="flex items-center justify-center gap-1.5 font-pixel text-[9px] text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            TIER VII · ASCENDED
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
          </div>
          <p className="text-[11px] text-slate-300">
            Cosmic Deep-Space Nebula · Orbiting Constellations · Prismatic Frame
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn w-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 text-[#09041a] border-white py-2.5 font-pixel text-[10px] cursor-pointer"
        >
          {isPreview ? "CLOSE PREVIEW" : "EMBRACE ASCENSION"}
        </button>
      </div>
    </div>
  );
}
