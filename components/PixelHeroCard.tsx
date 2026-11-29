"use client";

import React, { useMemo } from "react";
import { AlertTriangle, Flame, Skull, Sparkles } from "lucide-react";
import { getAmbientFxLayer, getExhaustedFxLayer } from "@/lib/pixel-art/fx";
import { getBackgroundLayer } from "@/lib/pixel-art/backgrounds";
import { getHeroLayer, getHeroShadow } from "@/lib/pixel-art/hero";
import { getWeaponLayer } from "@/lib/pixel-art/weapons";
import type { PixelRect } from "@/lib/pixel-art/types";
import { getLevelTier, STAT_CONFIG, TIER_CONFIG } from "@/lib/rpg";
import type { HeroTier, HpStatus, StatType } from "@/lib/types";

export interface PixelHeroCardProps {
  name: string;
  guildTitle?: string;
  level: number;
  streak: number;
  dominantStat: StatType;
  hpStatus?: HpStatus;
  isPreview?: boolean;
  className?: string;
}

function PixelLayer({ rects }: { rects: PixelRect[] }) {
  return (
    <>
      {rects.map((r, i) => (
        <rect
          key={`${r.x}-${r.y}-${r.w}-${r.fill}-${i}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={r.fill}
          fillOpacity={r.opacity}
          className={r.className}
        />
      ))}
    </>
  );
}

/**
 * Compact square procedural pixel avatar for the mobile slim sticky top HUD.
 */
export function MiniPixelAvatar({
  level,
  hpStatus = "healthy",
  size = 34,
}: {
  level: number;
  hpStatus?: HpStatus;
  size?: number;
}) {
  const tier: HeroTier = getLevelTier(level);
  const { bgRects, heroRects } = useMemo(
    () => ({
      bgRects: getBackgroundLayer(tier),
      heroRects: getHeroLayer(tier),
    }),
    [tier]
  );

  const borderClass =
    hpStatus === "exhausted"
      ? "border-rose-500"
      : hpStatus === "fatigued"
        ? "border-amber-400"
        : tier === "ascended"
          ? "border-fuchsia-400"
          : "border-[#5a6aa8]";

  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 overflow-hidden bg-[#090d16] border-2 ${borderClass}`}
    >
      <svg
        viewBox="10 18 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={`block h-full w-full ${
          hpStatus === "exhausted" ? "saturate-50 brightness-75" : ""
        }`}
      >
        <PixelLayer rects={bgRects} />
        <PixelLayer rects={heroRects} />
      </svg>
    </div>
  );
}

export function PixelHeroCard({
  name,
  guildTitle = "Novice Wanderer",
  level,
  streak,
  dominantStat,
  hpStatus = "healthy",
  isPreview = false,
  className = "",
}: PixelHeroCardProps) {
  const tier = getLevelTier(level);
  const tierMeta = TIER_CONFIG[tier];
  const statMeta = STAT_CONFIG[dominantStat];
  const isExhausted = hpStatus === "exhausted";
  const isFatigued = hpStatus === "fatigued";
  const hasStreakAura = streak >= 3 && !isExhausted;
  const isAscended = tier === "ascended";
  const isLegend = tier === "legend";

  const {
    backgroundRects,
    shadowRects,
    heroRects,
    weapon,
    fxRects,
    exhaustedFxRects,
  } = useMemo(() => {
    return {
      backgroundRects: getBackgroundLayer(tier),
      shadowRects: getHeroShadow(),
      heroRects: getHeroLayer(tier),
      weapon: getWeaponLayer(dominantStat, tier),
      fxRects: getAmbientFxLayer(tier, isExhausted ? 0 : streak),
      exhaustedFxRects: isExhausted ? getExhaustedFxLayer() : [],
    };
  }, [tier, dominantStat, streak, isExhausted]);

  const frameClass = isExhausted
    ? "border-rose-500/90 shadow-[0_0_20px_rgba(244,63,94,0.35),4px_4px_0_0_#05060c]"
    : isAscended
      ? "border-[#22d3ee] ascended-card-frame"
      : hasStreakAura
        ? "border-[#facc15] streak-aura-frame"
        : isFatigued
          ? "border-amber-400/90 shadow-[4px_4px_0_0_#05060c]"
          : "border-[#4c5b91] shadow-[4px_4px_0_0_#05060c]";

  return (
    <div className={`w-full flex flex-col ${className}`}>
      {/* Outer Top Preview Strip (never overlaps moon or sky artwork) */}
      {isPreview && (
        <div className="flex items-center justify-between px-2.5 py-1 bg-fuchsia-950 border-x-[3px] border-t-[3px] border-fuchsia-400 text-fuchsia-200 text-[8px] font-pixel tracking-wider">
          <span>PREVIEW MODE</span>
          <span className="text-amber-300">
            {isAscended ? "SECRET LV.100" : `LV.${level}`}
          </span>
        </div>
      )}

      {/* Strict 3:4 Procedural Pixel Hero Card */}
      <div
        className={`relative w-full aspect-[3/4] overflow-hidden select-none bg-[#090d16] border-[3px] ${frameClass}`}
      >
        {/* 36x48 Strict 3:4 Procedural Pixel SVG */}
        <svg
          viewBox="0 0 36 48"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`${name}, ${guildTitle} - Level ${level} ${tierMeta.title} (${hpStatus}) wielding ${statMeta.weaponName} in ${tierMeta.realm}`}
          className="block h-full w-full"
        >
          {/* Base scene dimmed & desaturated only when Exhausted */}
          <g
            data-layer="scene"
            className={
              isExhausted
                ? "transition-all duration-300 saturate-[0.4] brightness-[0.72]"
                : "transition-all duration-300"
            }
          >
            <g data-layer="background">
              <PixelLayer rects={backgroundRects} />
            </g>
            <g data-layer="shadow">
              <PixelLayer rects={shadowRects} />
            </g>
            <g data-layer="hero" className="animate-pixel-breathe">
              <PixelLayer rects={heroRects} />
            </g>
            <g data-layer="weapon" className={weapon.animClass}>
              <PixelLayer rects={weapon.rects} />
            </g>
            <g data-layer="fx">
              <PixelLayer rects={fxRects} />
            </g>
          </g>

          {/* Crisp 16-bit Pixel Fatigue FX (sweat drop + dizzy stars) rendered vividly on top */}
          {isExhausted && (
            <g data-layer="fatigue-fx">
              <PixelLayer rects={exhaustedFxRects} />
            </g>
          )}
        </svg>

        {/* Subtle dim crimson vignette overlay when Exhausted */}
        {isExhausted && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-rose-950/25 via-slate-950/20 to-rose-950/35" />
        )}

        {/* Crisp 16-bit Pixel Corner Brackets */}
        <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t-2 border-l-2 border-white/40" />
        <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t-2 border-r-2 border-white/40" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b-2 border-l-2 border-white/40" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b-2 border-r-2 border-white/40" />

        {/* Top HUD Badges */}
        <div className="pointer-events-none absolute top-2 left-2 right-2 flex items-start justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <div
              className="px-2 py-1 bg-[#090d1a]/88 border-2 text-[8px] sm:text-[9px] font-pixel tracking-wider uppercase"
              style={{
                borderColor: tierMeta.accentColor,
                color: tierMeta.accentColor,
              }}
            >
              LV.{level} {tierMeta.title}
            </div>

            {isLegend && (
              <div className="px-1.5 py-1 bg-[#090d1a]/90 border border-cyan-400/80 text-cyan-200 text-[7px] font-pixel tracking-wider">
                MAX TIER
              </div>
            )}

            {isAscended && (
              <div className="inline-flex items-center gap-1 px-1.5 py-1 border-2 text-[7px] font-pixel tracking-wider animate-ascended-badge">
                <Sparkles className="h-2.5 w-2.5 shrink-0" />
                ASCENDED
              </div>
            )}

            {isFatigued && (
              <div className="inline-flex items-center gap-1 px-1.5 py-1 bg-amber-950/92 border-2 border-amber-400 text-amber-300 text-[7px] font-pixel tracking-wider">
                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                FATIGUED
              </div>
            )}

            {isExhausted && (
              <div className="inline-flex items-center gap-1 px-1.5 py-1 bg-rose-950/95 border-2 border-rose-400 text-rose-200 text-[7px] font-pixel tracking-wider animate-exhausted-badge">
                <Skull className="h-2.5 w-2.5 shrink-0" />
                EXHAUSTED
              </div>
            )}
          </div>

          {hasStreakAura && (
            <div className="shrink-0 flex items-center gap-1 px-1.5 py-1 bg-amber-950/90 border-2 border-amber-400 text-amber-300 text-[8px] font-pixel">
              <Flame className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
              <span>{streak}D</span>
            </div>
          )}
        </div>

        {/* Bottom Retro Nameplate — Guild Title + Realm + Weapon stacked with zero truncation */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#060812] via-[#060812]/94 to-transparent px-3 pt-7 pb-2.5 flex flex-col gap-0.5">
          <p className="font-pixel text-[10px] text-white leading-snug drop-shadow-[2px_2px_0_#000]">
            {name}
          </p>
          <p className="text-[11px] font-semibold text-amber-300 leading-tight">
            {guildTitle}
          </p>
          <p className="text-[10px] text-slate-300 leading-tight">
            {tierMeta.realm}
          </p>
          <p
            className="text-[10px] font-semibold leading-tight"
            style={{ color: statMeta.color }}
          >
            {statMeta.label}: {statMeta.weaponName}
          </p>
        </div>
      </div>
    </div>
  );
}
