import type { HeroTier, StatType } from "@/lib/types";
import { parsePixelGrid, type PixelRect } from "./types";

/**
 * Weapon layer tied to highest stat — shifted 2–3 grid pixels closer to the hero's
 * right hand (x=21..24) so every weapon looks cleanly gripped or braced rather than floating detached.
 *
 * - STR -> Pixel Greatsword
 * - INT -> Glowing Arcane Staff
 * - WIS -> Floating Mystic Orb
 * - VIT -> Tower Shield
 */
export function getWeaponLayer(
  dominantStat: StatType,
  tier: HeroTier
): { rects: PixelRect[]; animClass: string } {
  const isRadiant = tier === "legend" || tier === "ascended";
  const isAscended = tier === "ascended";

  if (dominantStat === "STR") {
    const palette: Record<string, string> = {
      O: "#090d16",
      W: isAscended ? "#ffffff" : isRadiant ? "#fef08a" : "#f8fafc",
      B: isAscended ? "#22d3ee" : isRadiant ? "#facc15" : "#cbd5e1",
      b: isAscended ? "#f472b6" : isRadiant ? "#ca8a04" : "#64748b",
      G: isRadiant ? "#22d3ee" : "#facc15",
      g: isRadiant ? "#0891b2" : "#b45309",
      R: isAscended ? "#a855f7" : "#dc2626",
    };

    const grid = [
      "...O...",
      "..OWO..",
      "..OWBO.",
      "..OWBO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      "..OWbO.",
      ".OOGGO.",
      "OGGGGG0".replace("0", "O"),
      ".OgggO.",
      "..ORO..",
      "..ORO..",
      "..OGO..",
      "...O...",
    ];

    // Shifted from x=25 -> x=22 so hilt sits cleanly in hero's right hand
    return {
      rects: parsePixelGrid(grid, palette, 22, 16),
      animClass: "animate-pixel-breathe",
    };
  }

  if (dominantStat === "INT") {
    const palette: Record<string, string> = {
      O: "#090d16",
      C: "#ffffff",
      N: isAscended ? "#f472b6" : "#38bdf8",
      P: isRadiant ? "#22d3ee" : "#a855f7",
      G: "#facc15",
      W: isAscended ? "#c084fc" : "#78350f",
      w: isAscended ? "#6b21a8" : "#451a03",
    };

    const grid = [
      "..ONN..",
      ".ONCNO.",
      "ONCWCP0".replace("0", "O"),
      ".ONCPO.",
      "..OPO..",
      ".OGGGO.",
      "..OGO..",
      "..OWO..",
      "..OwO..",
      "..OWO..",
      "..OwO..",
      "..OWO..",
      "..OwO..",
      "..OWO..",
      "..OwO..",
      "..OWO..",
      "..OwO..",
      "..OWO..",
      "..OGO..",
      "...O...",
    ];

    // Shifted from x=25 -> x=22 so staff shaft sits directly in hero's grip
    return {
      rects: parsePixelGrid(grid, palette, 22, 17),
      animClass: "animate-pixel-breathe",
    };
  }

  if (dominantStat === "WIS") {
    const palette: Record<string, string> = {
      O: "#1e1033",
      W: "#ffffff",
      L: isAscended ? "#fef08a" : "#f0abfc",
      P: isAscended ? "#22d3ee" : "#c084fc",
      p: isAscended ? "#f472b6" : "#7e22ce",
      G: "#facc15",
      C: "#22d3ee",
    };

    const grid = [
      "...G...",
      ".......",
      "..OOO..",
      ".OLWPO.",
      "OLWPPpO",
      "OPPPPpO",
      ".OPppO.",
      "..OOO..",
      "C.....G",
      "...C...",
    ];

    // Shifted from x=26 -> x=23 so mystic orb hovers closely over hero's open palm
    return {
      rects: parsePixelGrid(grid, palette, 23, 21),
      animClass: "animate-pixel-float",
    };
  }

  // VIT -> Tower Shield shifted from x=24 -> x=21 so it braces cleanly on hero's arm
  const palette: Record<string, string> = {
    O: "#090d16",
    K: isAscended ? "#fef08a" : "#e2e8f0",
    M: isAscended ? "#facc15" : "#94a3b8",
    m: "#475569",
    E: isAscended ? "#f472b6" : isRadiant ? "#22d3ee" : "#4ade80",
    e: isAscended ? "#7c3aed" : isRadiant ? "#0284c7" : "#15803d",
    G: "#facc15",
  };

  const grid = [
    ".OOOOOOO.",
    "OKKKKKKMO",
    "OKeeGeeMO",
    "OKeEGEeMO",
    "OKGGGGGMO",
    "OKeEGEeMO",
    "OKeeGeeMO",
    "OMeeGeemO",
    "OMeeeeemO",
    ".OMeeemO.",
    ".OMeemO..",
    "..OMmO...",
    "...OO....",
  ];

  return {
    rects: parsePixelGrid(grid, palette, 21, 26),
    animClass: "animate-pixel-breathe",
  };
}
