import type { HeroTier } from "@/lib/types";
import { fillRect, type PixelRect } from "./types";

/**
 * Ambient flickering particles per tier + Streak >= 3 golden aura embers.
 */
export function getAmbientFxLayer(
  tier: HeroTier,
  streak: number
): PixelRect[] {
  const fx: PixelRect[] = [];

  if (tier === "novice") {
    fx.push(
      fillRect(4, 10, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      fillRect(11, 8, 1, 1, "#e2e8f0", { className: "animate-pixel-twinkle" }),
      fillRect(19, 9, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      fillRect(23, 13, 1, 1, "#cbd5e1", { className: "animate-pixel-twinkle" }),
      fillRect(7, 15, 1, 1, "#e2e8f0", { className: "animate-pixel-twinkle" }),
      fillRect(33, 15, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      // Campfire flames & rising sparks
      fillRect(5, 38, 2, 2, "#f97316", { className: "animate-pixel-flicker" }),
      fillRect(5, 37, 1, 1, "#facc15", { className: "animate-pixel-flicker" }),
      fillRect(6, 36, 1, 2, "#fde047", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(5, 34, 1, 1, "#fb923c", { className: "animate-pixel-twinkle" }),
      fillRect(7, 33, 1, 1, "#facc15", {
        className: "animate-pixel-flicker-slow",
      })
    );
  } else if (tier === "adventurer") {
    fx.push(
      fillRect(8, 25, 1, 1, "#fef08a", { className: "animate-pixel-flicker" }),
      fillRect(12, 13, 1, 1, "#86efac", { className: "animate-pixel-twinkle" }),
      fillRect(24, 16, 1, 1, "#fde047", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(29, 24, 1, 1, "#4ade80", { className: "animate-pixel-twinkle" }),
      fillRect(10, 31, 1, 1, "#fde047", { className: "animate-pixel-flicker" }),
      fillRect(28, 34, 1, 1, "#86efac", {
        className: "animate-pixel-flicker-slow",
      })
    );
  } else if (tier === "vanguard") {
    // Flickering fortress wall torches & highland twilight stars
    fx.push(
      fillRect(7, 29, 1, 2, "#f97316", { className: "animate-pixel-flicker" }),
      fillRect(7, 28, 1, 1, "#fde047", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(28, 29, 1, 2, "#f97316", { className: "animate-pixel-flicker" }),
      fillRect(28, 28, 1, 1, "#fde047", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(9, 10, 1, 1, "#e2e8f0", { className: "animate-pixel-twinkle" }),
      fillRect(18, 9, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      fillRect(26, 12, 1, 1, "#93c5fd", { className: "animate-pixel-twinkle" })
    );
  } else if (tier === "champion") {
    // Pulsing ancient cyan/violet ruins runes & twilight motes
    fx.push(
      fillRect(3, 29, 1, 1, "#7dd3fc", { className: "animate-pixel-flicker" }),
      fillRect(3, 31, 1, 1, "#e879f9", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(32, 29, 1, 1, "#7dd3fc", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(32, 31, 1, 1, "#e879f9", { className: "animate-pixel-flicker" }),
      fillRect(8, 14, 1, 1, "#c084fc", { className: "animate-pixel-twinkle" }),
      fillRect(27, 15, 1, 1, "#38bdf8", { className: "animate-pixel-twinkle" }),
      fillRect(17, 10, 1, 1, "#f0abfc", { className: "animate-pixel-twinkle" })
    );
  } else if (tier === "sovereign") {
    // Driving alpine snow & storm sparks
    fx.push(
      fillRect(5, 11, 1, 1, "#f8fafc", { className: "animate-pixel-flicker" }),
      fillRect(14, 10, 1, 1, "#bae6fd", { className: "animate-pixel-twinkle" }),
      fillRect(22, 13, 1, 1, "#f8fafc", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(31, 15, 1, 1, "#e2e8f0", { className: "animate-pixel-twinkle" }),
      fillRect(8, 22, 1, 1, "#f8fafc", { className: "animate-pixel-flicker" }),
      fillRect(26, 25, 1, 1, "#fde047", { className: "animate-pixel-flicker" }),
      fillRect(4, 31, 1, 1, "#bae6fd", { className: "animate-pixel-twinkle" })
    );
  } else if (tier === "legend") {
    // Astral stars & floating neon energy shards
    fx.push(
      fillRect(5, 12, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      fillRect(15, 9, 1, 1, "#22d3ee", { className: "animate-pixel-twinkle" }),
      fillRect(27, 11, 1, 1, "#f472b6", { className: "animate-pixel-twinkle" }),
      fillRect(7, 17, 1, 1, "#22d3ee", { className: "animate-pixel-flicker" }),
      fillRect(26, 16, 1, 1, "#a855f7", { className: "animate-pixel-twinkle" }),
      fillRect(6, 33, 1, 1, "#f472b6", { className: "animate-pixel-flicker" }),
      fillRect(30, 33, 1, 1, "#22d3ee", {
        className: "animate-pixel-flicker-slow",
      })
    );
  } else {
    // Ascended (Lv 100+): Orbiting prismatic starlight & cosmic flares
    fx.push(
      fillRect(3, 12, 1, 1, "#ffffff", { className: "animate-pixel-flicker" }),
      fillRect(6, 15, 1, 1, "#22d3ee", { className: "animate-pixel-twinkle" }),
      fillRect(29, 14, 1, 1, "#f472b6", { className: "animate-pixel-flicker" }),
      fillRect(31, 16, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
      fillRect(11, 11, 1, 1, "#facc15", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(24, 11, 1, 1, "#22d3ee", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(5, 31, 1, 1, "#f472b6", { className: "animate-pixel-twinkle" }),
      fillRect(30, 31, 1, 1, "#22d3ee", { className: "animate-pixel-twinkle" }),
      fillRect(17, 16, 2, 1, "#ffffff", { className: "animate-pixel-flicker" })
    );
  }

  // Streak >= 3: Radiant golden aura particles flanking the hero
  if (streak >= 3) {
    fx.push(
      fillRect(9, 25, 1, 1, "#facc15", { className: "animate-pixel-flicker" }),
      fillRect(8, 32, 1, 2, "#fde047", {
        className: "animate-pixel-flicker-slow",
      }),
      fillRect(10, 38, 1, 1, "#fb923c", { className: "animate-pixel-twinkle" }),
      fillRect(26, 35, 1, 2, "#fde047", { className: "animate-pixel-flicker" }),
      fillRect(17, 15, 2, 1, "#fef08a", {
        className: "animate-pixel-flicker-slow",
      })
    );
  }

  return fx;
}

/**
 * Animated 16-bit pixel fatigue FX (sweat drop + dizzy stars) rendered near the
 * hero's head on the 36x48 grid when hpStatus === "exhausted".
 */
export function getExhaustedFxLayer(): PixelRect[] {
  return [
    // Classic 16-bit cyan pixel sweat drop dripping near right temple
    fillRect(22, 22, 1, 1, "#e0f2fe", { className: "animate-pixel-sweat" }),
    fillRect(21, 23, 2, 2, "#38bdf8", { className: "animate-pixel-sweat" }),
    fillRect(22, 23, 1, 1, "#bae6fd", { className: "animate-pixel-sweat" }),
    // Orbiting dizzy pixel stars / sparks above brow
    fillRect(11, 18, 1, 1, "#fde047", { className: "animate-pixel-flicker" }),
    fillRect(12, 17, 1, 1, "#fbbf24", { className: "animate-pixel-float" }),
    fillRect(13, 18, 1, 1, "#fef08a", { className: "animate-pixel-twinkle" }),
    fillRect(21, 17, 1, 1, "#fde047", { className: "animate-pixel-float" }),
    fillRect(22, 18, 1, 1, "#f43f5e", { className: "animate-pixel-flicker" }),
    fillRect(16, 16, 2, 1, "#fbbf24", {
      className: "animate-pixel-flicker-slow",
    }),
  ];
}
