import type { HeroTier } from "@/lib/types";
import { fillRect, parsePixelGrid, type PixelRect } from "./types";

/**
 * 1. Lv 1–9 (Novice): Cozy pixel campfire & starry night village
 */
function getNoviceBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    fillRect(0, 0, 36, 7, "#090d21"),
    fillRect(0, 7, 36, 8, "#0f1636"),
    fillRect(0, 15, 36, 9, "#16204a"),
    fillRect(0, 24, 36, 10, "#1d2959"),
    fillRect(0, 29, 36, 5, "#14223b"),
    fillRect(3, 27, 11, 3, "#14223b"),
    fillRect(21, 28, 15, 3, "#14223b"),
    fillRect(0, 34, 36, 3, "#1a382c"),
    fillRect(0, 37, 36, 11, "#132920"),
    fillRect(4, 38, 28, 8, "#29201c"),
    fillRect(7, 37, 22, 1, "#29201c"),
    fillRect(10, 40, 16, 5, "#362a24"),
    fillRect(1, 35, 3, 1, "#26523e"),
    fillRect(31, 35, 4, 1, "#26523e"),
    fillRect(2, 43, 3, 1, "#1e4232"),
    fillRect(30, 44, 4, 1, "#1e4232"),
  ];

  // Crescent Moon positioned cleanly below top HUD badges (x=27, y=9)
  rects.push(
    ...parsePixelGrid(
      [".YYY.", "YY..Y", "YY...", "YY..Y", ".YYY."],
      { Y: "#fef08a" },
      27,
      9
    )
  );

  // Cozy village cottages
  rects.push(
    ...parsePixelGrid(
      ["..RR....", ".RRRR...", "RRRRRR..", ".BBBB...", ".BWWB...", ".BBBB..."],
      { R: "#4c2b2b", B: "#28233a", W: "#fbbf24" },
      1,
      25
    ),
    ...parsePixelGrid(
      ["...RR...", "..RRRR..", ".RRRRRR.", "..BBBB..", "..BWWB..", "..BBBB.."],
      { R: "#4c2b2b", B: "#28233a", W: "#f59e0b" },
      27,
      26
    )
  );

  // Pine silhouettes
  rects.push(
    ...parsePixelGrid(
      ["..G..", ".GGG.", "GGGGG", ".GGG.", "GGGGG", "..T.."],
      { G: "#143d2d", T: "#3b2314" },
      8,
      28
    ),
    ...parsePixelGrid(
      ["..G..", ".GGG.", "GGGGG", "..T.."],
      { G: "#143d2d", T: "#3b2314" },
      24,
      30
    )
  );

  // Campfire logs & stone ring
  rects.push(
    ...parsePixelGrid(
      ["..LL..", ".L..L.", "SSLLSS", ".SSSS."],
      { L: "#6b3e26", S: "#64748b" },
      3,
      39
    ),
    fillRect(2, 41, 8, 2, "#f59e0b", { opacity: 0.16 })
  );

  return rects;
}

/**
 * 2. Lv 10–19 (Adventurer): Misty pixel emerald forest & guild lantern
 */
function getAdventurerBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    fillRect(0, 0, 36, 8, "#06171a"),
    fillRect(0, 8, 36, 10, "#0b2427"),
    fillRect(0, 18, 36, 10, "#103333"),
    fillRect(0, 28, 36, 7, "#184540"),
    fillRect(5, 16, 4, 18, "#0e2f2e"),
    fillRect(14, 19, 3, 15, "#0e2f2e"),
    fillRect(26, 15, 5, 19, "#0e2f2e"),
    fillRect(0, 27, 36, 2, "#5eead4", { opacity: 0.14 }),
    fillRect(0, 31, 36, 3, "#99f6e4", { opacity: 0.16 }),
    fillRect(0, 35, 36, 13, "#0d291e"),
    fillRect(7, 37, 22, 11, "#1e293b"),
    fillRect(9, 38, 18, 9, "#334155"),
    fillRect(10, 39, 4, 2, "#475569"),
    fillRect(16, 39, 5, 2, "#475569"),
    fillRect(23, 39, 3, 2, "#475569"),
    fillRect(12, 43, 5, 2, "#475569"),
    fillRect(19, 43, 6, 2, "#475569"),
    fillRect(8, 41, 2, 1, "#22c55e"),
    fillRect(26, 42, 2, 1, "#22c55e"),
    fillRect(0, 0, 4, 36, "#291c16"),
    fillRect(3, 0, 1, 36, "#3f2b21"),
    fillRect(32, 0, 4, 36, "#291c16"),
    fillRect(32, 0, 1, 36, "#3f2b21"),
  ];

  rects.push(
    ...parsePixelGrid(
      [
        "GGGGGGGGGGGGGG....GGGGGGGGGGGG",
        "GGGGGGGGGgGG........GGgGGGGGGG",
        "GGGGGGgG................GgGGGG",
        "GGGG......................GGGG",
      ],
      { G: "#14532d", g: "#16a34a" },
      3,
      0
    )
  );

  // Hanging Guild Lantern post
  rects.push(
    ...parsePixelGrid(
      [
        "WWWWW.",
        "W...I.",
        "W..III",
        "W..IYI",
        "W..III",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "W.....",
        "WWW...",
      ],
      { W: "#5c3a21", I: "#475569", Y: "#fde047" },
      4,
      22
    ),
    fillRect(5, 23, 6, 6, "#facc15", { opacity: 0.16 }),
    ...parsePixelGrid([".G.G.", "GGGGG"], { G: "#22c55e" }, 1, 36),
    ...parsePixelGrid([".G.G.", "GGGGG"], { G: "#22c55e" }, 30, 37)
  );

  return rects;
}

/**
 * 3. Lv 20–29 (Vanguard): Highland stone fortress
 */
function getVanguardBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    // Crisp highland evening sky
    fillRect(0, 0, 36, 8, "#0d1630"),
    fillRect(0, 8, 36, 9, "#172752"),
    fillRect(0, 17, 36, 9, "#243b73"),
    fillRect(0, 26, 36, 9, "#2d4b82"),
    // Rolling highland ridges
    fillRect(0, 27, 36, 8, "#1b333a"),
    fillRect(0, 25, 12, 4, "#1f3d44"),
    fillRect(24, 26, 12, 4, "#1f3d44"),
  ];

  // Highland Stone Fortress battlements & towers
  rects.push(
    ...parsePixelGrid(
      [
        "S.S.S..........................S.S.S",
        "SSSSS..........................SSSSS",
        "SSsSS..S.S.S.S.S.S.S.S.S.S.S...SSsSS",
        "SSWSS..SSSSSSSSSSSSSSSSSSSSSS..SSWSS",
        "SSsSS..SsSsSsSsSsSsSsSsSsSsSS..SSsSS",
        "SSsSS..SSSSSSSSSSSSSSSSSSSSSS..SSsSS",
        "SSBSS..SSsSSsSSsSSsSSsSSsSSsS..SSBSS",
        "SSBSS..SSSSSSSSSSSSSSSSSSSSSS..SSBSS",
        "SSsSS..SsSSsSSsSSsSSsSSsSSsSS..SSsSS",
        "SSsSS..SSSSSSSSSSSSSSSSSSSSSS..SSsSS",
        "SSSSS..SSSSSSSSSSSSSSSSSSSSSS..SSSSS",
      ],
      {
        S: "#64748b",
        s: "#475569",
        W: "#fbbf24",
        B: "#2563eb",
      },
      0,
      20
    )
  );

  // Fortress courtyard cobblestones
  rects.push(
    fillRect(0, 34, 36, 14, "#1e293b"),
    fillRect(0, 35, 36, 2, "#64748b"),
    fillRect(0, 37, 36, 11, "#334155"),
    fillRect(2, 38, 7, 3, "#475569"),
    fillRect(11, 38, 8, 3, "#475569"),
    fillRect(21, 38, 7, 3, "#475569"),
    fillRect(30, 38, 5, 3, "#475569"),
    fillRect(5, 42, 8, 3, "#475569"),
    fillRect(16, 42, 9, 3, "#475569"),
    fillRect(27, 42, 7, 3, "#475569")
  );

  // Courtyard wall sconces
  rects.push(
    fillRect(7, 31, 1, 2, "#78350f"),
    fillRect(28, 31, 1, 2, "#78350f"),
    fillRect(6, 28, 3, 3, "#f59e0b", { opacity: 0.2 }),
    fillRect(27, 28, 3, 3, "#f59e0b", { opacity: 0.2 })
  );

  return rects;
}

/**
 * 4. Lv 30–39 (Champion): Glowing ancient ruins at twilight
 */
function getChampionBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    // Deep violet-indigo twilight sky with warm dusk horizon
    fillRect(0, 0, 36, 7, "#110b29"),
    fillRect(0, 7, 36, 8, "#201347"),
    fillRect(0, 15, 36, 8, "#381c61"),
    fillRect(0, 23, 36, 6, "#5c266e"),
    fillRect(0, 29, 36, 6, "#7c3368"),
    // Distant silhouetted broken aqueduct & arches
    fillRect(0, 25, 36, 9, "#1c1236"),
    fillRect(9, 21, 18, 4, "#241645"),
    fillRect(13, 23, 10, 6, "#5c266e"), // glowing dusk archway opening
  ];

  // Glowing ancient stone temple floor
  rects.push(
    fillRect(0, 34, 36, 14, "#1a1430"),
    fillRect(0, 35, 36, 2, "#4c3b73"),
    fillRect(0, 37, 36, 11, "#271d45"),
    fillRect(4, 38, 8, 3, "#372a5e"),
    fillRect(14, 38, 8, 3, "#372a5e"),
    fillRect(24, 38, 8, 3, "#372a5e"),
    fillRect(8, 42, 9, 4, "#372a5e"),
    fillRect(19, 42, 9, 4, "#372a5e"),
    // Floor arcane rune inlay
    fillRect(12, 39, 12, 1, "#38bdf8", { opacity: 0.35 })
  );

  // Crumbled ancient pillars with glowing cyan-violet runes
  rects.push(
    ...parsePixelGrid(
      [
        "SSSS..",
        ".ddSS.",
        ".dSdS.",
        ".dRdS.",
        ".dSdS.",
        ".dVdS.",
        ".dSdS.",
        ".dRdS.",
        "SSSSS.",
        "ddddd.",
      ],
      { S: "#94a3b8", d: "#3f385c", R: "#38bdf8", V: "#c084fc" },
      1,
      26
    ),
    ...parsePixelGrid(
      [
        "..SSSS",
        ".SSdd.",
        ".SdSd.",
        ".SdRd.",
        ".SdSd.",
        ".SdVd.",
        ".SdSd.",
        ".SdRd.",
        ".SSSSS",
        ".ddddd",
      ],
      { S: "#94a3b8", d: "#3f385c", R: "#38bdf8", V: "#c084fc" },
      29,
      26
    )
  );

  return rects;
}

/**
 * 5. Lv 40–49 (Sovereign): Stormy snowy mountain peak
 */
function getSovereignBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    // Dark tempest storm sky
    fillRect(0, 0, 36, 7, "#070a17"),
    fillRect(0, 7, 36, 8, "#0f172a"),
    fillRect(0, 15, 36, 9, "#1e293b"),
    fillRect(0, 24, 36, 11, "#27364f"),
    // Brooding storm clouds
    fillRect(0, 6, 14, 4, "#172038"),
    fillRect(18, 8, 18, 4, "#172038"),
    fillRect(7, 9, 14, 3, "#0f172a"),
  ];

  // Dramatic jagged lightning streak (animated)
  rects.push(
    ...parsePixelGrid(
      [
        "..Y..",
        ".YY..",
        "..YY.",
        "...Y.",
        "..YY.",
        "..Y..",
        ".Y...",
      ],
      { Y: "#fde047" },
      27,
      10,
      "animate-pixel-lightning"
    )
  );

  // Towering snowy alpine peaks
  rects.push(
    ...parsePixelGrid(
      [
        ".......SS.................SS........",
        "......SSSS...............SSSS.......",
        ".....SSssSS.............SSssSS......",
        "....SSssssSS....SSS....SSssssSS.....",
        "...MMssssssMM..SSsSS..MMssssssMM....",
        "..MMMssMMssMMMSSsssSSMMMssMMssMMM...",
        ".MMMMMMMMMMMMSSsssssSSMMMMMMMMMMMM..",
        "MMMMMMMMMMMMMMsssssssMMMMMMMMMMMMMMM",
        "MMMMMMMMMMMMMMMMMMMMMmMMMMMMMMMMMMMM",
        "mMMMMMMMMMMMMMMMMMMmmMMMMMMMMMMMMMMm",
        "mmMMMMMMMMMMMMMMMMmmMMMMMMMMMMMMMMmm",
      ],
      { S: "#f8fafc", s: "#93c5fd", M: "#334155", m: "#1e293b" },
      0,
      16
    )
  );

  // Windswept snowy summit crag
  rects.push(
    fillRect(0, 34, 36, 14, "#1e293b"),
    fillRect(0, 34, 36, 3, "#e2e8f0"),
    fillRect(4, 37, 28, 3, "#cbd5e1"),
    fillRect(0, 40, 36, 8, "#334155"),
    fillRect(2, 41, 10, 3, "#475569"),
    fillRect(24, 41, 10, 3, "#475569"),
    fillRect(0, 43, 6, 5, "#e2e8f0"),
    fillRect(29, 42, 7, 6, "#e2e8f0")
  );

  return rects;
}

/**
 * 6. Lv 50–99 (Legend — Apparent Cap): Floating citadel beneath a neon pixel aurora
 */
function getLegendBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    fillRect(0, 0, 36, 9, "#060412"),
    fillRect(0, 9, 36, 10, "#0e0826"),
    fillRect(0, 19, 36, 11, "#180d3d"),
    fillRect(0, 30, 36, 18, "#0b0720"),
  ];

  // Sweeping neon pixel aurora ribbons
  rects.push(
    ...parsePixelGrid(
      [
        "....CCCCCC..........PPPPPP..........",
        "..CCGGGGCCCC......PPPPmmPPPP........",
        ".CGGGGGGGGCCC....PPmmmmmmPPP....CCC.",
        "....GGGGGCCCCCCC..PmmmmmPP....CCGGGC",
        ".......CCCCPPPPPPPPmmmmP....CCGGGG..",
        "..........PPPPmmmmmmPP....CCC.......",
      ],
      { C: "#22d3ee", G: "#34d399", P: "#a855f7", m: "#f472b6" },
      0,
      6,
      "animate-pixel-aurora"
    )
  );

  // Distant floating citadel spires
  rects.push(
    ...parsePixelGrid(
      ["..Y..", "..S..", ".SSS.", ".SYS.", "SSSSS", "SSYSS", ".DDD.", "..D.."],
      { Y: "#facc15", S: "#4c1d95", D: "#1e1b4b" },
      2,
      19
    ),
    ...parsePixelGrid(
      ["..C..", "..S..", ".SSS.", ".SCS.", "SSSSS", "SSCSS", ".DDD.", "..D.."],
      { C: "#22d3ee", S: "#4c1d95", D: "#1e1b4b" },
      29,
      18
    )
  );

  // Levitating Obsidian & Gold Floating Citadel Platform
  rects.push(
    ...parsePixelGrid(
      [
        "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
        ".GppppppppppppppppppppppppppppppG.",
        "GppCCppppppGGppppppGGppppppCCppppG",
        "GppppppppppppppppppppppppppppppppG",
        ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.",
        "..DDDccDDDDDDDDDDDDDDDDDDDDccDDD..",
        "....DDDDDDDDDDDDDDDDDDDDDDDDDD....",
        "......DDDDDDccDDDDDDccDDDDDD......",
        ".........DDDDDDDDDDDDDDDD.........",
        ".............DDDDDDDD.............",
        "................DD................",
      ],
      {
        G: "#facc15",
        p: "#312e81",
        C: "#22d3ee",
        D: "#1e1b4b",
        c: "#a855f7",
      },
      1,
      35
    ),
    fillRect(14, 46, 8, 1, "#22d3ee", { opacity: 0.5 }),
    fillRect(16, 47, 4, 1, "#f472b6", { opacity: 0.6 })
  );

  return rects;
}

/**
 * 7. Lv 100+ (SECRET — Ascended): Cosmic deep-space nebula with orbiting pixel constellations
 */
function getAscendedBackground(): PixelRect[] {
  const rects: PixelRect[] = [
    // Deep cosmic void
    fillRect(0, 0, 36, 48, "#04020d"),
    fillRect(0, 6, 36, 32, "#09041c", { opacity: 0.9 }),
  ];

  // Swirling cosmic nebula bands (magenta, violet, cyan, gold dust)
  rects.push(
    ...parsePixelGrid(
      [
        "..........VVVVVVVV..................",
        "......VVVVMMMMMMMMVV................",
        "....VVMMMMMMmmMMMMMMVV..............",
        "...VMMMMmmPPPPmmMMMMMMV.............",
        "....VVMMMPPPPPPMMMVVCC..............",
        "......VVVPPPPPPMMVCCCCCC............",
        ".........VVVVVVCCCCCCCCCC...........",
        "............CCCCCCCCCCGGCC..........",
        "...........CCCCCCGGGGGGCCCC.........",
        "..........CCCCGGGGGGGGCCCCCC........",
        "...........VVVCCCCCCVVVV............",
      ],
      {
        V: "#2e1065",
        M: "#701a75",
        m: "#a21caf",
        P: "#ec4899",
        C: "#0e7490",
        G: "#22d3ee",
      },
      0,
      7,
      "animate-pixel-aurora"
    )
  );

  // Orbiting pixel constellation lines & star nodes (left & right arcs)
  rects.push(
    // Left constellation
    fillRect(3, 12, 1, 1, "#fef08a"),
    fillRect(4, 13, 1, 1, "#38bdf8", { opacity: 0.45 }),
    fillRect(5, 14, 1, 1, "#38bdf8", { opacity: 0.45 }),
    fillRect(6, 15, 1, 1, "#ffffff"),
    fillRect(5, 16, 1, 1, "#f472b6", { opacity: 0.45 }),
    fillRect(4, 17, 1, 1, "#f472b6", { opacity: 0.45 }),
    fillRect(3, 18, 1, 1, "#22d3ee"),
    fillRect(4, 19, 1, 1, "#38bdf8", { opacity: 0.45 }),
    fillRect(5, 20, 1, 1, "#facc15"),
    // Right constellation
    fillRect(32, 11, 1, 1, "#22d3ee"),
    fillRect(31, 12, 1, 1, "#f472b6", { opacity: 0.45 }),
    fillRect(30, 13, 1, 1, "#f472b6", { opacity: 0.45 }),
    fillRect(29, 14, 1, 1, "#ffffff"),
    fillRect(30, 15, 1, 1, "#38bdf8", { opacity: 0.45 }),
    fillRect(31, 16, 1, 1, "#fef08a"),
    fillRect(32, 17, 1, 1, "#38bdf8", { opacity: 0.45 }),
    fillRect(33, 18, 1, 1, "#f472b6"),
    // Upper cosmic halo ring
    fillRect(10, 9, 16, 1, "#facc15", { opacity: 0.25 }),
    fillRect(8, 10, 2, 1, "#22d3ee", { opacity: 0.35 }),
    fillRect(26, 10, 2, 1, "#f472b6", { opacity: 0.35 })
  );

  // Ethereal starlight crystal dais beneath the Ascended hero
  rects.push(
    ...parsePixelGrid(
      [
        "....CCCCCCCCWWWWWWWWCCCCCCCC....",
        "..CCMMMMMMMMGGGGGGGGMMMMMMMMCC..",
        ".CMMppppppppCCCCCCCCppppppppMMC.",
        "..GGDDDDDDDDppppppppDDDDDDDDGG..",
        "....DDDDDDDDMMMMMMMMDDDDDDDD....",
        ".......DDDDDDCCCCCCDDDDDD.......",
        "...........DDDDDDDDDD...........",
        "...............DD...............",
      ],
      {
        W: "#ffffff",
        C: "#22d3ee",
        M: "#f472b6",
        G: "#facc15",
        p: "#4c1d95",
        D: "#1e1b4b",
      },
      2,
      36
    ),
    fillRect(12, 44, 12, 1, "#22d3ee", { opacity: 0.5 }),
    fillRect(15, 45, 6, 1, "#f472b6", { opacity: 0.7 }),
    fillRect(17, 46, 2, 1, "#fef08a", { opacity: 0.85 })
  );

  return rects;
}

export function getBackgroundLayer(tier: HeroTier): PixelRect[] {
  switch (tier) {
    case "novice":
      return getNoviceBackground();
    case "adventurer":
      return getAdventurerBackground();
    case "vanguard":
      return getVanguardBackground();
    case "champion":
      return getChampionBackground();
    case "sovereign":
      return getSovereignBackground();
    case "legend":
      return getLegendBackground();
    case "ascended":
      return getAscendedBackground();
  }
}
