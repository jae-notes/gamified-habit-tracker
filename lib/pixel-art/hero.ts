import type { HeroTier } from "@/lib/types";
import { fillRect, parsePixelGrid, type PixelRect } from "./types";

/**
 * Grounded shadow beneath the hero's boots (stays anchored while hero breathes).
 */
export function getHeroShadow(): PixelRect[] {
  return [
    fillRect(13, 41, 10, 1, "#000000", { opacity: 0.45 }),
    fillRect(12, 42, 12, 1, "#000000", { opacity: 0.35 }),
  ];
}

/**
 * Hero & Armor pixel sprites for all 7 tiers:
 * 1. novice (Lv 1–9): Cloth tunic + headband
 * 2. adventurer (Lv 10–19): Leather armor + emerald guild cloak
 * 3. vanguard (Lv 20–29): Steel armor + royal blue apprentice robe
 * 4. champion (Lv 30–39): Rune-etched battle plate + violet-cyan glow
 * 5. sovereign (Lv 40–49): Obsidian & gold royal regalia + sovereign crown
 * 6. legend (Lv 50–99): Neon artifact armor + crown
 * 7. ascended (Lv 100+): Celestial prismatic armor + pixel wings + floating halo
 */
export function getHeroLayer(tier: HeroTier): PixelRect[] {
  if (tier === "novice") {
    const palette: Record<string, string> = {
      O: "#0f172a",
      H: "#7c2d12",
      h: "#b45309",
      B: "#ef4444",
      S: "#fed7aa",
      s: "#fdba74",
      E: "#0f172a",
      W: "#ffffff",
      T: "#3b82f6",
      t: "#1d4ed8",
      c: "#e2e8f0",
      L: "#78350f",
      l: "#a16207",
      P: "#334155",
    };

    const grid = [
      "................",
      "................",
      ".....OOOOOO.....",
      "....OHhHHHHO....",
      "...OOBBBBBBOO...",
      "...OHSSSSSSHO...",
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "....OsSSSSsO....",
      ".....OccccO.....",
      "...OOTTTTTTOO...",
      "..OSTTTTTTTTSO..",
      "..OSTtTTTTtTSO..",
      "..OSTtTTTTtTSO..",
      "...OOTTTTTTOO...",
      "....OLLllLLO....",
      "....OTTTTTTO....",
      "....OTtOOtTO....",
      "....OPO..OPO....",
      "....OPO..OPO....",
      "....OLO..OLO....",
      "...OLLl..lLLO...",
      "...OOOO..OOOO...",
    ];

    return parsePixelGrid(grid, palette, 10, 18);
  }

  if (tier === "adventurer") {
    const palette: Record<string, string> = {
      O: "#090d16",
      G: "#10b981",
      g: "#047857",
      H: "#7c2d12",
      h: "#c2410c",
      S: "#fed7aa",
      E: "#0f172a",
      W: "#ffffff",
      L: "#92400e",
      l: "#b45309",
      d: "#451a03",
      M: "#cbd5e1",
      P: "#1e293b",
      B: "#5c2d16",
    };

    const grid = [
      "................",
      ".....OOOOOO.....",
      "....OggggggO....",
      "...OgHhHHHggO...",
      "...OgHHHHHHgO...",
      "...OgSSSSSSgO...",
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "....OGGGGGGO....",
      "..OOGGLLLLGGOO..",
      ".OGgGLlMLlLGgGO.",
      ".OGgGLLLLLLGgGO.",
      ".OGgOdLddLdOgGO.",
      ".OgGOdLLLLdOGgO.",
      ".OgG.OMllMO.GgO.",
      ".OgO.OLLLLOOgO..",
      "..OO.OLdOdLOOO..",
      ".....OPO.OPO....",
      ".....OPO.OPO....",
      "....OBBO.OBBO...",
      "...OBBMO.OMBBO..",
      "...OOOOO.OOOOO..",
    ];

    return parsePixelGrid(grid, palette, 10, 19);
  }

  if (tier === "vanguard") {
    // Steel armor + royal blue apprentice robe/tabard
    const palette: Record<string, string> = {
      O: "#090d16",
      K: "#e2e8f0", // steel highlight
      A: "#94a3b8", // steel mid
      a: "#475569", // steel shadow
      B: "#2563eb", // royal robe/tabard
      b: "#1d4ed8", // robe shade
      G: "#facc15", // trim
      H: "#7c2d12",
      S: "#fed7aa",
      E: "#0f172a",
      W: "#ffffff",
      P: "#1e293b",
    };

    const grid = [
      "................",
      ".....OOOOOO.....",
      "....OAAAAAAO....",
      "...OAKHHHHKAO...",
      "...OAHSSSSHAO...",
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "....OBBGGGBO....",
      "..OOKKBBBBKKOO..",
      ".OKKAAABBBAAKKO.",
      ".OKaAAbGGbAAaKO.",
      "..OOaABBBBAAOO..",
      "....OABBBBAO....",
      "....OGGGGGGO....",
      "....OBbBBbBO....",
      "....OBbOObBO....",
      "....OAO..OAO....",
      "....OKO..OKO....",
      "...OKAO..OAKO...",
      "...OaaO..OaaO...",
      "...OOOO..OOOO...",
    ];

    return parsePixelGrid(grid, palette, 10, 20);
  }

  if (tier === "champion") {
    // Rune-etched battle plate glowing cyan & violet
    const palette: Record<string, string> = {
      O: "#090d16",
      C: "#7e22ce", // twilight violet mantle
      c: "#4c1d95", // mantle shade
      K: "#cbd5e1", // etched steel highlight
      A: "#64748b", // forged plate
      a: "#334155", // dark plate
      R: "#38bdf8", // glowing cyan runes
      V: "#c084fc", // violet rune core
      H: "#7c2d12",
      S: "#fed7aa",
      E: "#0f172a",
      W: "#ffffff",
      P: "#1e293b",
    };

    const grid = [
      "......O..O......",
      ".....OKRRKO.....",
      "....OKAVVAKO....",
      "...OAAHHHHAAO...",
      "...OASSSSSSAO...",
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "....OCRaaRCO....",
      ".OOKKAAAAAAKKOO.",
      "OCKKAAARRRAAKKCO",
      "OCaKAARVVVRKaCCO",
      "OCcOAaARRAaAOcCO",
      "OCc.OAAAAAAO.cCO",
      "OcO.ORRRRRRO.OcO",
      ".OO.OAaOOaAO.OO.",
      "....OPO..OPO....",
      "....OAO..OAO....",
      "....ORO..ORO....",
      "...OKAO..OAKO...",
      "...OKRO..ORKO...",
      "...OOOO..OOOO...",
    ];

    return parsePixelGrid(grid, palette, 10, 20);
  }

  if (tier === "sovereign") {
    // Obsidian & gold royal regalia + sovereign crown
    const palette: Record<string, string> = {
      O: "#05060c",
      G: "#facc15", // royal gold
      g: "#ca8a04", // gold shadow
      Y: "#fef08a", // gold highlight
      D: "#1e1b2e", // obsidian armor
      d: "#312e4a", // obsidian bevel
      C: "#b91c1c", // royal crimson cape
      c: "#7f1d1d", // cape shade
      S: "#fed7aa",
      E: "#0f172a",
      W: "#ffffff",
      H: "#3f2618",
    };

    const grid = [
      "....O..OO..O....",
      "....OGYGGYGO....",
      "...OOGGGGGGOO...",
      "...ODHHHHHHDO...",
      "...ODSSSSSSDO...",
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "....OCGddGCO....",
      ".OOGGDDDDDDGGOO.",
      "OCYGGDDGGDDGGYCO",
      "OCcGGDYGGYDGGcCO",
      "OCcODDdGGdDDOcCO",
      "OCc.ODDDDDDO.cCO",
      "OcO.OGGYYGGO.OcO",
      ".OO.ODGOOGDO.OO.",
      "....ODO..ODO....",
      "....OGO..OGO....",
      "....ODO..ODO....",
      "...OGDO..ODGO...",
      "...OGYO..OYGO...",
      "...OOOO..OOOO...",
    ];

    return parsePixelGrid(grid, palette, 10, 20);
  }

  if (tier === "legend") {
    // Neon artifact armor + crown
    const palette: Record<string, string> = {
      O: "#090514",
      Y: "#fef08a",
      G: "#facc15",
      N: "#22d3ee",
      V: "#7c3aed",
      v: "#4c1d95",
      M: "#f472b6",
      S: "#fed7aa",
      E: "#0f172a",
      W: "#ffffff",
      H: "#fde68a",
      A: "#1e1b4b",
    };

    const grid = [
      "................",
      ".....Y.YY.Y.....",
      "....OGYGGYGO....",
      "...OOGGGGGGOO...",
      "...OHHSSSSHH0...".replace("0", "O"),
      "...OSWESSWESO...",
      "...OSSSSSSSSO...",
      "..OOVGNNNNNGVOO.",
      ".OYYGGANNNAGGYYO",
      "OVYGGANWWWNAGGYO",
      "OVvOGGANNNGGOvVO",
      "OVv.OGGMMGGO.vVO",
      "OVv.OAGGGGGAO.vO",
      "OvO.OGN..NGO.OvO",
      ".OO.OAO..OAO.OO.",
      "....OGO..OGO....",
      "....ONO..ONO....",
      "...OGYO..OYGO...",
      "...OGNO..ONGO...",
      "...OOOO..OOOO...",
    ];

    return parsePixelGrid(grid, palette, 10, 21);
  }

  // 7. ascended (Lv 100+ — SECRET): Celestial prismatic armor + full pixel wings + floating halo
  const wingsPalette: Record<string, string> = {
    W: "#ffffff",
    C: "#22d3ee",
    M: "#f472b6",
    P: "#c084fc",
    Y: "#fef08a",
    G: "#facc15",
  };

  // Wide 28x15 prismatic pixel wings centered behind the hero (x=4..31, y=20..34)
  const wingsGrid = [
    ".CC......................CC.",
    "CCWW....................WWCC",
    "CWWYY..................YYWWC",
    "CWWYMM................MMYWWC",
    ".CWWYMP..............PMYWWC.",
    "..CWWYPP............PPYWWC..",
    "..CCWYP..............PYWCC..",
    "...CMW................WMC...",
    "...CMM................MMC...",
    "....PP................PP....",
    "....CC................CC....",
    ".....C................C.....",
  ];

  const heroPalette: Record<string, string> = {
    O: "#09041a",
    Y: "#fef08a", // celestial halo
    G: "#facc15", // astral gold
    W: "#ffffff", // starlight pearl armor
    C: "#22d3ee", // prismatic cyan
    M: "#f472b6", // prismatic magenta
    P: "#a855f7", // cosmic violet
    S: "#fed7aa",
    E: "#0f172a",
    H: "#f0abfc", // radiant starlight hair
  };

  const heroGrid = [
    "...YYYYYYYYYY...",
    "..Y..........Y..",
    "....CGYWWYGC....",
    "...OOGGGGGGOO...",
    "...OHHSSSSHH0...".replace("0", "O"),
    "...OSWCWSWCSO...",
    "...OSSSSSSSSO...",
    "..OOCWMMMMWCOO..",
    ".OWWGGWCCWGGWWO.",
    "OMWGGWCWWCWGGWMO",
    "OPWOGGWCCWGGOwPO".replace("w", "W"),
    ".OO.OGWMMWGO.OO.",
    "....OWGGGGWO....",
    "....OCW..WCO....",
    "....OPO..OPO....",
    "....OGO..OGO....",
    "....OCO..OCO....",
    "...OGYO..OYGO...",
    "...OCMO..OMCO...",
    "...OOOO..OOOO...",
  ];

  return [
    ...parsePixelGrid(wingsGrid, wingsPalette, 4, 21),
    ...parsePixelGrid(heroGrid, heroPalette, 10, 21),
  ];
}
