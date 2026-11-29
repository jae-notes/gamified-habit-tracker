import { GoogleGenAI, Type } from "@google/genai";
import { DIFFICULTY_CONFIG, getEffectiveStreakMultiplier } from "./rpg";
import type {
  AppraiseQuestApiResponse,
  DailyTimeBudget,
  Difficulty,
  Frequency,
  GenerateQuestsApiResponse,
  GmVerificationResult,
  Hero,
  Quest,
  QuestDraft,
  StatType,
  VerificationMode,
} from "./types";

export interface VerifyProofInput {
  quest: Quest;
  hero: Hero;
  proofText: string;
  imageBase64?: string | null;
  imageMimeType?: string | null;
  forceMock?: boolean;
}

const VALID_STATS: StatType[] = ["STR", "INT", "WIS", "VIT"];
const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const VALID_FREQUENCIES: Frequency[] = ["daily", "weekly"];
const VALID_MODES: VerificationMode[] = ["visual", "grounded", "reflection"];

function sanitizeStat(val: unknown, fallback: StatType = "INT"): StatType {
  const s = String(val ?? "").toUpperCase() as StatType;
  return VALID_STATS.includes(s) ? s : fallback;
}

function sanitizeDifficulty(
  val: unknown,
  fallback: Difficulty = "medium"
): Difficulty {
  const d = String(val ?? "").toLowerCase() as Difficulty;
  return VALID_DIFFICULTIES.includes(d) ? d : fallback;
}

function sanitizeFrequency(
  val: unknown,
  fallback: Frequency = "daily"
): Frequency {
  const f = String(val ?? "").toLowerCase() as Frequency;
  return VALID_FREQUENCIES.includes(f) ? f : fallback;
}

function sanitizeMode(
  val: unknown,
  fallback: VerificationMode = "visual"
): VerificationMode {
  const m = String(val ?? "").toLowerCase() as VerificationMode;
  return VALID_MODES.includes(m) ? m : fallback;
}

function sanitizeQuestDraft(raw: Partial<QuestDraft>): QuestDraft | null {
  const title = String(raw.title ?? "").trim().slice(0, 76);
  const description = String(raw.description ?? "").trim().slice(0, 280);
  if (!title || !description) return null;
  return {
    title,
    description,
    statType: sanitizeStat(raw.statType),
    difficulty: sanitizeDifficulty(raw.difficulty),
    frequency: sanitizeFrequency(raw.frequency),
    verificationMode: sanitizeMode(raw.verificationMode),
  };
}

const LOW_EFFORT_PHRASES = new Set([
  "done",
  "good",
  "ok",
  "okay",
  "did it",
  "finished",
  "yes",
  "yep",
  "completed",
  "nice",
  "great",
  "fine",
  "test",
  "asdf",
]);

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text: string): number {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6).length;
}

export function evaluateWithMockGm(
  input: VerifyProofInput
): GmVerificationResult {
  const { quest, hero, proofText, imageBase64 } = input;
  const trimmed = proofText.trim();
  const lower = trimmed.toLowerCase().replace(/[.!?]+$/g, "");
  const words = countWords(trimmed);
  const sentences = countSentences(trimmed);
  const hasImage = Boolean(imageBase64 && imageBase64.length > 20);
  const diff = DIFFICULTY_CONFIG[quest.difficulty];
  const streakMult = getEffectiveStreakMultiplier(hero.streak, hero.hp, hero.maxHp);

  if (quest.verificationMode === "visual") {
    if (!hasImage) {
      return {
        verified: false,
        quality_score: 2,
        xp_awarded: 0,
        stat_gain: 0,
        gm_comment:
          "Halt, adventurer! The Guild Scrying Glass sees no proof image for this visual quest.",
        rejection_tip:
          "Upload a clear photo showing your completed habit (e.g., dish plated, workout, or workspace) and optionally add a brief note.",
      };
    }

    const quality = words >= 6 ? 9 : 8;
    const xp = Math.round(diff.baseXp * streakMult * (0.9 + quality * 0.02));
    return {
      verified: true,
      quality_score: quality,
      xp_awarded: xp,
      stat_gain: diff.baseStatGain,
      gm_comment: `By the Pixel Forge! Your visual proof for "${quest.title}" shines with true adventurer grit — +${xp} XP and +${diff.baseStatGain} ${quest.statType}!`,
      rejection_tip: "",
    };
  }

  if (quest.verificationMode === "grounded") {
    if (!hasImage) {
      return {
        verified: false,
        quality_score: 2,
        xp_awarded: 0,
        stat_gain: 0,
        gm_comment:
          "Where is the ancient scroll? Grounded quests require both visual evidence and your own synthesis!",
        rejection_tip:
          "Attach a photo of your book page, recipe notes, code screen, or study sheet alongside a 2–3 sentence summary in your own words.",
      };
    }

    if (LOW_EFFORT_PHRASES.has(lower) || words < 16 || sentences < 2) {
      return {
        verified: false,
        quality_score: 3,
        xp_awarded: 0,
        stat_gain: 0,
        gm_comment:
          "Nice try, apprentice! The Arcane Archivist demands more than a hasty scribble to cross-check your scroll.",
        rejection_tip:
          "Write at least 2–3 concrete sentences explaining the key idea, takeaway, or technique visible in your uploaded image.",
      };
    }

    const quality = words >= 30 ? 9 : 8;
    const xp = Math.round(diff.baseXp * streakMult * (0.9 + quality * 0.02));
    return {
      verified: true,
      quality_score: quality,
      xp_awarded: xp,
      stat_gain: diff.baseStatGain,
      gm_comment: `Splendid synthesis! Your summary aligns tightly with your proof for "${quest.title}" — the Guild awards +${xp} XP and +${diff.baseStatGain} ${quest.statType}!`,
      rejection_tip: "",
    };
  }

  // reflection mode
  if (LOW_EFFORT_PHRASES.has(lower) || words < 12) {
    return {
      verified: false,
      quality_score: 2,
      xp_awarded: 0,
      stat_gain: 0,
      gm_comment:
        "A mere whisper in the tavern won't pass the Sage's Trial! Share a genuine reflection from your journey today.",
      rejection_tip:
        "Replace short replies like 'done' or 'good' with 2–3 specific sentences about what you noticed, felt, or learned during this habit.",
    };
  }

  const quality = words >= 28 ? 9 : 8;
  const xp = Math.round(diff.baseXp * streakMult * (0.9 + quality * 0.02));
  return {
    verified: true,
    quality_score: quality,
    xp_awarded: xp,
    stat_gain: diff.baseStatGain,
    gm_comment: `Wisdom blooms around the campfire! Your honest reflection on "${quest.title}" earns +${xp} XP and +${diff.baseStatGain} ${quest.statType}.`,
    rejection_tip: "",
  };
}

export async function verifyProofWithGemini(input: VerifyProofInput): Promise<{
  result: GmVerificationResult;
  usedMockGm: boolean;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (input.forceMock || !apiKey) {
    return {
      result: evaluateWithMockGm(input),
      usedMockGm: true,
    };
  }

  const { quest, hero, proofText, imageBase64, imageMimeType } = input;
  const diff = DIFFICULTY_CONFIG[quest.difficulty];
  const streakMult = getEffectiveStreakMultiplier(hero.streak, hero.hp, hero.maxHp);
  const targetXp = Math.round(diff.baseXp * streakMult);

  const systemInstruction = `You are the witty, fair, encouraging 16-bit Pixel RPG Game Master for "Pixel Quest", a daily habit tracker.
Evaluate the hero's submitted proof strictly according to the quest's verification_mode:

1. "visual": Requires an uploaded image genuinely showing evidence of the habit (e.g., workout, dish, desk cleanup, sketch, walk). Reject blank, irrelevant, or missing images.
2. "grounded": Requires BOTH an uploaded image (book page, code editor, recipe notes, study sheet, diagram) AND a 2-3 sentence summary in the user's own words. Perform OCR/visual inspection of the image and cross-check whether the user's summary genuinely reflects specific concepts/details from the image rather than fabricating, being generic, or blindly copy-pasting without comprehension.
3. "reflection": Text-only personal reflection (journaling, meditation, mindfulness). Reject low-effort responses like "done", "good", "did it", or vague one-liners; require concrete, thoughtful personal reflection (at least 2 meaningful sentences).

Scoring & Rewards:
- quality_score: integer 1 to 10.
- If verified is true:
  - xp_awarded should be close to ${targetXp} (base ${diff.baseXp} XP × ${streakMult}x streak multiplier, optionally +/-10% based on quality_score).
  - stat_gain should be ${diff.baseStatGain} (or ${diff.baseStatGain + 1} for an exceptional 10/10 proof).
  - rejection_tip should be an empty string "".
- If verified is false:
  - xp_awarded MUST be 0 and stat_gain MUST be 0.
  - gm_comment should be a witty, playful 1-2 sentence RPG Game Master rejection.
  - rejection_tip MUST give a concrete, constructive tip on what to fix to pass on retry.`;

  const userPrompt = `Hero: ${hero.name} (${hero.guildTitle}, Lv.${hero.level}, Occupation: ${hero.occupation || "Adventurer"}, Streak: ${hero.streak} days, Multiplier: ${streakMult}x)
Quest Title: ${quest.title}
Quest Description: ${quest.description}
Stat Type: ${quest.statType}
Difficulty: ${quest.difficulty} (Base XP: ${diff.baseXp}, Base Stat Gain: +${diff.baseStatGain})
Verification Mode: ${quest.verificationMode}
Has Attached Image: ${Boolean(imageBase64)}
Hero's Written Proof / Note:
"""
${proofText.trim() || "(No text note provided)"}
"""

Return ONLY the structured JSON evaluation.`;

  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: userPrompt }];

  if (imageBase64 && imageMimeType) {
    const cleanBase64 = imageBase64.includes(",")
      ? imageBase64.split(",")[1]
      : imageBase64;
    parts.push({
      inlineData: {
        mimeType: imageMimeType,
        data: cleanBase64,
      },
    });
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction,
      temperature: 0.4,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verified: { type: Type.BOOLEAN },
          quality_score: { type: Type.INTEGER },
          xp_awarded: { type: Type.INTEGER },
          stat_gain: { type: Type.INTEGER },
          gm_comment: { type: Type.STRING },
          rejection_tip: { type: Type.STRING },
        },
        required: [
          "verified",
          "quality_score",
          "xp_awarded",
          "stat_gain",
          "gm_comment",
          "rejection_tip",
        ],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty verification response.");
  }

  const parsed = JSON.parse(rawText) as Partial<GmVerificationResult>;
  const verified = Boolean(parsed.verified);
  const qualityScore = Math.max(
    1,
    Math.min(10, Math.round(Number(parsed.quality_score) || (verified ? 8 : 3)))
  );

  const minAllowedXp = Math.round(targetXp * 0.85);
  const maxAllowedXp = Math.round(targetXp * 1.2);
  const rawXp = Math.round(Number(parsed.xp_awarded) || targetXp);
  const xpAwarded = verified
    ? Math.max(minAllowedXp, Math.min(maxAllowedXp, rawXp))
    : 0;

  const rawStatGain = Math.round(
    Number(parsed.stat_gain) || diff.baseStatGain
  );
  const statGain = verified
    ? Math.max(
        diff.baseStatGain,
        Math.min(diff.baseStatGain + 1, rawStatGain)
      )
    : 0;

  return {
    result: {
      verified,
      quality_score: qualityScore,
      xp_awarded: xpAwarded,
      stat_gain: statGain,
      gm_comment:
        parsed.gm_comment?.trim() ||
        (verified
          ? `Quest verified! The Guild grants you +${xpAwarded} XP.`
          : "The Game Master requests clearer proof before stamping your scroll."),
      rejection_tip: verified
        ? ""
        : parsed.rejection_tip?.trim() ||
          "Provide clearer, more specific proof matching the quest instructions and retry.",
    },
    usedMockGm: false,
  };
}

// ============================================================================
// PATCH 3: GUILD ONBOARDING GENERATOR (Gemini + Rich Mock GM Fallback)
// ============================================================================

export interface OnboardingGeneratorInput {
  name: string;
  occupation: string;
  focusGoals: string;
  dailyTimeBudget: DailyTimeBudget;
  forceMock?: boolean;
}

export interface OnboardingGeneratorOutput {
  guildTitle: string;
  gmWelcome: string;
  quests: QuestDraft[];
  usedMockGm: boolean;
}

function getDurationLabel(budget: DailyTimeBudget): {
  short: string;
  deep: string;
  deepDiff: Difficulty;
} {
  if (budget === "30m") {
    return { short: "10-minute", deep: "20-minute", deepDiff: "medium" };
  }
  if (budget === "2h+") {
    return { short: "20-minute", deep: "60-minute", deepDiff: "hard" };
  }
  return { short: "15-minute", deep: "35-minute", deepDiff: "medium" };
}

function extractGoalSnippets(focusGoals: string): string[] {
  return focusGoals
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4)
    .slice(0, 3);
}

function buildCustomGuildTitle(occupation: string): string {
  const clean = occupation.trim();
  const lower = clean.toLowerCase();

  if (/(nurse|doctor|medic|therap|physio|dentist|health|vet)/.test(lower)) {
    return "Sanctuary Healer";
  }
  if (/(teach|prof|tutor|educat|coach|mentor)/.test(lower)) {
    return "Lore Mentor";
  }
  if (/(music|violin|pian|jazz|guitar|drum|vocal|singer|audio|composer)/.test(lower)) {
    return "Resonant Bard";
  }
  if (/(writ|author|journal|editor|poet|copy)/.test(lower)) {
    return "Chronicle Scribe";
  }
  if (/(architect|civil|mechanic|carpenter|wood|craft|forge|electric)/.test(lower)) {
    return "Spire Masterwright";
  }
  if (/(pilot|driver|travel|barista|bartend|baker|pastry)/.test(lower)) {
    if (/(baker|pastry|barista)/.test(lower)) return "Hearth Alchemist";
    return "Horizon Navigator";
  }
  if (/(law|attorney|account|finance|analyst|consult|market|sales)/.test(lower)) {
    return "Guild Strategist";
  }
  if (/(photo|film|video|animat|illustr|art)/.test(lower)) {
    return "Lens Illusionist";
  }
  if (/(parent|mom|dad|homemak)/.test(lower)) {
    return "Keep Guardian";
  }

  const primaryWord =
    clean
      .split(/[\s/]+/)
      .filter(Boolean)[0]
      ?.replace(/[^a-zA-Z0-9-]/g, "") || "Guild";
  const titled =
    primaryWord.charAt(0).toUpperCase() + primaryWord.slice(1).toLowerCase();
  return `${titled} Tactician`;
}

export function generateMockOnboardingPack(
  input: OnboardingGeneratorInput
): OnboardingGeneratorOutput {
  const occLower = input.occupation.toLowerCase();
  const dur = getDurationLabel(input.dailyTimeBudget);
  const goalSnippets = extractGoalSnippets(input.focusGoals);
  const topGoal = goalSnippets[0];

  if (/(chef|culinary|cook|kitchen|baker|pastry)/.test(occLower)) {
    return {
      guildTitle: "Hearth Alchemist",
      gmWelcome: `Welcome to the Guild, ${input.name}! Your Hearth Alchemist crest is forged—time to turn kitchen craft and post-shift recovery into XP.`,
      quests: [
        {
          title: "Post-Shift Mobility Reset",
          description: `Complete a ${dur.short} lower-back, shoulder, and calf stretch routine after being on your feet.`,
          statType: "STR",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: topGoal
            ? `Test Kitchen: ${topGoal.slice(0, 36)}`
            : "Seasonal Dish R&D Trial",
          description: topGoal
            ? `Spend a focused ${dur.deep} block working on "${topGoal}" and summarize the flavor or technique breakthrough.`
            : `Test one new seasonal flavor pairing or plating technique during a ${dur.deep} R&D block and explain what worked.`,
          statType: "INT",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "grounded",
        },
        {
          title: "Clean Fuel & Low-Sugar Guard",
          description:
            "Prepare one clean, balanced low-sugar meal or shift hydration bottle to protect your stamina.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Service Debrief Reflection",
          description:
            "Write 2–3 sentences reflecting on one station win today and one mise-en-place improvement for tomorrow.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Signature Menu Blueprint",
          description:
            "Document a refined recipe sheet, costing note, or seasonal menu concept and explain the key balance choices.",
          statType: "INT",
          difficulty: "hard",
          frequency: "weekly",
          verificationMode: "grounded",
        },
      ],
      usedMockGm: true,
    };
  }

  if (/(dev|engineer|program|software|code)/.test(occLower)) {
    return {
      guildTitle: "Code Artificer",
      gmWelcome: `Hail, ${input.name} the Code Artificer! Your quests are calibrated for ${input.dailyTimeBudget} daily focus without burnout.`,
      quests: [
        {
          title: "Desk-Break Iron Circuit",
          description: `Step away from the screen for a ${dur.short} strength, walk, or posture-reset session.`,
          statType: "STR",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: topGoal
            ? `Deep Build: ${topGoal.slice(0, 36)}`
            : "Focused Architecture Sprint",
          description: topGoal
            ? `Dedicate a distraction-free ${dur.deep} block toward "${topGoal}" and summarize what you shipped or learned.`
            : `Complete a focused ${dur.deep} coding or technical reading sprint and summarize the core concept in your own words.`,
          statType: "INT",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "grounded",
        },
        {
          title: "Clean Fuel & Eyes-Off-Screen",
          description:
            "Eat a real meal away from your keyboard and capture a quick proof snapshot.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Evening Debug Log",
          description:
            "Reflect in 2–3 sentences on what unlocked momentum today and the single top priority for tomorrow.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Weekend Artifact Release",
          description:
            "Ship a meaningful feature, refactor, or study write-up and explain the technical trade-offs you made.",
          statType: "INT",
          difficulty: "hard",
          frequency: "weekly",
          verificationMode: "grounded",
        },
      ],
      usedMockGm: true,
    };
  }

  if (/(creator|design|artist|writer|video|content)/.test(occLower)) {
    return {
      guildTitle: "Prism Weaver",
      gmWelcome: `Welcome, ${input.name} the Prism Weaver! Daily craft, creative courage, and energy rituals await.`,
      quests: [
        {
          title: "Studio Energy Movement",
          description: `Complete a ${dur.short} walk, stretch, or workout to refresh your body between creative sessions.`,
          statType: "STR",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: topGoal
            ? `Craft Study: ${topGoal.slice(0, 36)}`
            : "Daily Visual / Draft Study",
          description: topGoal
            ? `Spend ${dur.deep} advancing "${topGoal}" and share a photo of your WIP plus a 2-sentence critique.`
            : `Create a ${dur.deep} sketch, layout study, or draft and explain the visual or narrative choice you explored.`,
          statType: "INT",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "grounded",
        },
        {
          title: "Inspiration & Clarity Journal",
          description:
            "Capture one creative spark you noticed today and how you will apply it to your next piece.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Hydration & Workspace Reset",
          description:
            "Clear your studio desk and fuel up with a nourishing meal or snack before starting your session.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Publish a Finished Piece",
          description:
            "Ship one complete design, post, video, or portfolio artifact this week and share what you learned.",
          statType: "INT",
          difficulty: "hard",
          frequency: "weekly",
          verificationMode: "grounded",
        },
      ],
      usedMockGm: true,
    };
  }

  if (/(fitness|athlete|trainer|gym|sport|runner)/.test(occLower)) {
    return {
      guildTitle: "Iron Vanguard",
      gmWelcome: `Rise, ${input.name} the Iron Vanguard! Discipline in training, nutrition, and recovery will forge your legend.`,
      quests: [
        {
          title: topGoal
            ? `Training Block: ${topGoal.slice(0, 34)}`
            : "Primary Conditioning Session",
          description: topGoal
            ? `Complete your ${dur.deep} session focused on "${topGoal}" and snap visual proof of your workout or log.`
            : `Complete a ${dur.deep} strength, cardio, or skill training block with high form quality.`,
          statType: "STR",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "High-Protein Recovery Meal",
          description:
            "Prepare a balanced, nutrient-dense meal supporting training recovery and hydration.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Biomechanics & Form Study",
          description:
            "Review a training log, mobility drill, or sports science note and summarize 2 cues you will apply.",
          statType: "INT",
          difficulty: "medium",
          frequency: "weekly",
          verificationMode: "grounded",
        },
        {
          title: "Mind-Muscle Recovery Check",
          description:
            "Reflect in 2–3 sentences on sleep quality, soreness, and mental composure from today's session.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Mobility & Core Armor",
          description: `Complete a ${dur.short} joint-health, core stability, or cooldown stretch ritual.`,
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
      ],
      usedMockGm: true,
    };
  }

  if (/(student|college|school|grad|research|phd)/.test(occLower)) {
    return {
      guildTitle: "Arcane Scholar",
      gmWelcome: `Greetings, ${input.name} the Arcane Scholar! Let's turn study sessions and daily wellness into steady XP.`,
      quests: [
        {
          title: topGoal
            ? `Study Quest: ${topGoal.slice(0, 36)}`
            : "Active Recall Tome Session",
          description: topGoal
            ? `Spend ${dur.deep} studying "${topGoal}", snap a photo of your notes, and summarize the main insight in 2–3 sentences.`
            : `Complete a ${dur.deep} focused reading or problem-set session and summarize what you mastered in your own words.`,
          statType: "INT",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "grounded",
        },
        {
          title: "Campus Movement Break",
          description: `Take a ${dur.short} walk, run, or workout away from textbooks to sharpen memory consolidation.`,
          statType: "STR",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Brain Fuel & Hydration",
          description:
            "Eat a balanced meal or healthy study snack instead of skipping meals during coursework.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Feynman Reflection Check",
          description:
            "Write 2–3 sentences explaining one concept that clicked today and one question to ask next class.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Weekly Exam / Project Milestone",
          description:
            "Complete a full practice test, lab section, or essay draft and summarize the hardest section you solved.",
          statType: "INT",
          difficulty: "hard",
          frequency: "weekly",
          verificationMode: "grounded",
        },
      ],
      usedMockGm: true,
    };
  }

  if (/(entrepreneur|founder|business|startup|ceo|freelance)/.test(occLower)) {
    return {
      guildTitle: "Guild Founder",
      gmWelcome: `Hail, ${input.name} the Guild Founder! High-leverage moves, resilience, and sharp focus will grow your realm.`,
      quests: [
        {
          title: topGoal
            ? `Needle-Mover: ${topGoal.slice(0, 34)}`
            : "High-Leverage Outreach / Build",
          description: topGoal
            ? `Spend ${dur.deep} moving "${topGoal}" forward and capture proof of the deliverable + a 2-sentence takeaway.`
            : `Execute one ${dur.deep} revenue, customer discovery, or product block and summarize the outcome.`,
          statType: "INT",
          difficulty: dur.deepDiff,
          frequency: "daily",
          verificationMode: "grounded",
        },
        {
          title: "Founder Stamina Training",
          description: `Complete a ${dur.short} workout or brisk outdoor walk to keep stress low and energy sharp.`,
          statType: "STR",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Executive Clarity Debrief",
          description:
            "Write 2–3 honest sentences on today's highest-leverage decision and what noise you will cut tomorrow.",
          statType: "WIS",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "reflection",
        },
        {
          title: "Sustainable Energy Ritual",
          description:
            "Step away for a nourishing meal or clean evening wind-down to protect tomorrow's focus.",
          statType: "VIT",
          difficulty: "easy",
          frequency: "daily",
          verificationMode: "visual",
        },
        {
          title: "Weekly Growth Review",
          description:
            "Review metrics, customer notes, or weekly roadmap and explain the #1 experiment for next week.",
          statType: "WIS",
          difficulty: "hard",
          frequency: "weekly",
          verificationMode: "grounded",
        },
      ],
      usedMockGm: true,
    };
  }

  // Smart Custom Occupation Fallback
  const guildTitle = buildCustomGuildTitle(input.occupation);
  const roleLabel = input.occupation.trim() || "Adventurer";

  return {
    guildTitle,
    gmWelcome: `Welcome to the Guild, ${input.name} the ${guildTitle}! Your ${roleLabel} quest board is tailored to your ${input.dailyTimeBudget} daily rhythm.`,
    quests: [
      {
        title: topGoal
          ? `Craft Focus: ${topGoal.slice(0, 36)}`
          : `${roleLabel.slice(0, 24)} Mastery Block`,
        description: topGoal
          ? `Dedicate a focused ${dur.deep} session toward "${topGoal}" and summarize your concrete progress in 2–3 sentences.`
          : `Spend ${dur.deep} deliberately practicing a core ${roleLabel} skill and summarize what you improved.`,
        statType: "INT",
        difficulty: dur.deepDiff,
        frequency: "daily",
        verificationMode: "grounded",
      },
      {
        title: goalSnippets[1]
          ? `Active Ritual: ${goalSnippets[1].slice(0, 34)}`
          : "Daily Strength & Mobility",
        description: goalSnippets[1]
          ? `Make concrete progress on "${goalSnippets[1]}" during a ${dur.short} session and snap visual proof.`
          : `Complete a ${dur.short} workout, stretch, or brisk walk to build physical resilience.`,
        statType: "STR",
        difficulty: "easy",
        frequency: "daily",
        verificationMode: "visual",
      },
      {
        title: goalSnippets[2]
          ? `Vitality Guard: ${goalSnippets[2].slice(0, 32)}`
          : "Nourishing Fuel & Recovery",
        description: goalSnippets[2]
          ? `Follow through on "${goalSnippets[2]}" today and upload a quick photo proving your consistency.`
          : "Prepare a balanced, nourishing meal or recovery habit to keep your HP topped up.",
        statType: "VIT",
        difficulty: "easy",
        frequency: "daily",
        verificationMode: "visual",
      },
      {
        title: `${guildTitle} Reflection`,
        description:
          "Write 2–3 sentences reflecting on one meaningful win from today and one adjustment for tomorrow.",
        statType: "WIS",
        difficulty: "easy",
        frequency: "daily",
        verificationMode: "reflection",
      },
      {
        title: `Weekly ${roleLabel.slice(0, 22)} Milestone`,
        description: `Complete one ambitious weekly milestone advancing your ${roleLabel} goals and explain the key takeaway.`,
        statType: "INT",
        difficulty: "hard",
        frequency: "weekly",
        verificationMode: "grounded",
      },
    ],
    usedMockGm: true,
  };
}

export async function generateOnboardingPackWithGemini(
  input: OnboardingGeneratorInput
): Promise<OnboardingGeneratorOutput> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (input.forceMock || !apiKey) {
    return generateMockOnboardingPack(input);
  }

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `You are the 16-bit Pixel RPG Game Master for "Pixel Quest".
Register a new hero into the Guild based on their real-world occupation, personal focus goals, and daily time budget.
Return structured JSON with:
1. "guild_title": A creative, heroic 2–3 word RPG Guild Title derived directly from their real-world occupation (e.g. Chef -> "Hearth Alchemist", Developer -> "Code Artificer", Student -> "Arcane Scholar", Nurse -> "Sanctuary Healer").
2. "gm_welcome": A witty, encouraging 1–2 sentence RPG welcome message.
3. "quests": Exactly 4 or 5 concrete, realistic starter quests balanced across STR, INT, WIS, and VIT:
   - Strictly calibrated to daily_time_budget ("30m" = quick 10–15 min habits, "1h" = balanced 20–35 min habits, "2h+" = deeper 45–60 min habits).
   - Directly weave in their occupation and personal focus_goals (never default to generic developer habits unless they ARE a developer).
   - Assign appropriate difficulty ("easy" | "medium" | "hard"), frequency ("daily" | "weekly"), and verification_mode ("visual" | "grounded" | "reflection").`;

  const prompt = `Hero Name: ${input.name}
Real-World Occupation: ${input.occupation}
Personal Focus Goals: ${input.focusGoals || "Build steady daily momentum, health, and craft mastery"}
Daily Available Time Budget: ${input.dailyTimeBudget}

Generate the hero's Guild Title and 4-5 tailored RPG starter quests.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.6,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          guild_title: { type: Type.STRING },
          gm_welcome: { type: Type.STRING },
          quests: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                statType: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                frequency: { type: Type.STRING },
                verificationMode: { type: Type.STRING },
              },
              required: [
                "title",
                "description",
                "statType",
                "difficulty",
                "frequency",
                "verificationMode",
              ],
            },
          },
        },
        required: ["guild_title", "gm_welcome", "quests"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty onboarding response.");
  }

  const parsed = JSON.parse(rawText) as {
    guild_title?: string;
    gm_welcome?: string;
    quests?: Array<Partial<QuestDraft>>;
  };

  const validQuests = (parsed.quests ?? [])
    .map(sanitizeQuestDraft)
    .filter((q): q is QuestDraft => Boolean(q))
    .slice(0, 5);

  if (validQuests.length < 3) {
    return generateMockOnboardingPack(input);
  }

  return {
    guildTitle:
      parsed.guild_title?.trim().slice(0, 48) ||
      buildCustomGuildTitle(input.occupation),
    gmWelcome:
      parsed.gm_welcome?.trim() ||
      `Welcome to the Guild, ${input.name}! Your personalized quest board is ready.`,
    quests: validQuests,
    usedMockGm: false,
  };
}

// ============================================================================
// PATCH 3: GM AUTO-APPRAISAL (Gemini + Smart Heuristic Mock Fallback)
// ============================================================================

export interface AppraiseQuestInput {
  title: string;
  description: string;
  occupation: string;
  dailyTimeBudget: DailyTimeBudget;
  forceMock?: boolean;
}

export function appraiseQuestMock(
  input: AppraiseQuestInput
): AppraiseQuestApiResponse {
  const combined = `${input.title} ${input.description}`.toLowerCase();

  // Infer Stat Type
  let statType: StatType = "INT";
  if (
    /(gym|workout|run|jog|lift|push-?up|pull-?up|squat|stretch|yoga|mobility|walk|swim|bike|exercise|train|cardio|core)/.test(
      combined
    )
  ) {
    statType = "STR";
  } else if (
    /(water|hydrat|sleep|meal|cook|eat|vegetable|protein|sugar|vitamin|floss|walk outside|fast|rest|posture|clean|tidy)/.test(
      combined
    )
  ) {
    statType = "VIT";
  } else if (
    /(meditat|journal|reflect|gratitude|mindful|breathe|prayer|therapy|screen-?free|unplug|debrief|review day)/.test(
      combined
    )
  ) {
    statType = "WIS";
  }

  // Infer Verification Mode
  let verificationMode: VerificationMode = "visual";
  if (
    /(meditat|journal|reflect|gratitude|mindful|thought|feel|unplug|debrief)/.test(
      combined
    )
  ) {
    verificationMode = "reflection";
  } else if (
    /(read|study|book|chapter|syllabus|code|algorithm|course|lecture|essay|notes|research|summarize|practice test|recipe R&D|menu concept|blueprint)/.test(
      combined
    )
  ) {
    verificationMode = "grounded";
  }

  // Objectively appraise relative effort (anti-cheese trivial detection!)
  const isTrivial =
    /(drink a glass|glass of water|drink water|make bed|take vitamin|floss|brush teeth|5 min|5-min|five min|1 glass|one glass|open app|stretch for 2)/.test(
      combined
    );
  const isHard =
    /(90 min|60 min|1 hour|2 hour|10k|5k|marathon|full project|ship|publish|entire chapter|deep work|heavy|intense|develop new|complete menu|exam|prototype|full routine)/.test(
      combined
    );
  const isMedium =
    /(30 min|45 min|20 min|10 pages|20 pages|workout|session|cook|prepare|practice|study|draft|design|sprint|circuit)/.test(
      combined
    );

  let difficulty: Difficulty = "medium";
  let gmNote = "";

  if (isTrivial) {
    difficulty = "easy";
    gmNote =
      "A noble micro-habit, hero, but the Guild scales fair bounties — appraised at EASY (30 XP) so true dragon-slaying stays earned!";
  } else if (isHard) {
    difficulty = "hard";
    gmNote = `Now THAT is a worthy trial for a ${input.occupation || "seasoned adventurer"}! Appraised at HARD (100 XP) — bring strong proof.`;
  } else if (isMedium) {
    difficulty = "medium";
    gmNote = `Solid daily craft matching your ${input.dailyTimeBudget} time budget — appraised at MEDIUM (60 XP) for ${statType}.`;
  } else {
    difficulty = countWords(combined) <= 5 ? "easy" : "medium";
    gmNote =
      difficulty === "easy"
        ? `Clean, approachable quest — appraised at EASY (30 XP) to keep your streak alive.`
        : `Well-balanced habit for your ${input.dailyTimeBudget} schedule — appraised at MEDIUM (60 XP).`;
  }

  return {
    statType,
    difficulty,
    verificationMode,
    gmNote,
    usedMockGm: true,
  };
}

export async function appraiseQuestWithGemini(
  input: AppraiseQuestInput
): Promise<AppraiseQuestApiResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (input.forceMock || !apiKey) {
    return appraiseQuestMock(input);
  }

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `You are the impartial, witty 16-bit Pixel RPG Game Master appraising a user-created habit quest.
Evaluate the quest's relative real-world effort for this hero (considering their occupation and daily time budget):
- Prevent XP inflation: trivial tasks (e.g., "drink a glass of water", "make bed", "5 min stretch") MUST be "easy" (30 XP).
- Moderate 20–40 min efforts should be "medium" (60 XP).
- Demanding 45+ min deep-work, strenuous workouts, or substantial creative/study milestones earn "hard" (100 XP).
- Choose the best stat_type: STR (physical/training), INT (learning/craft/building), WIS (reflection/mindfulness/strategy), VIT (nutrition/hydration/sleep/recovery).
- Choose the best verification_mode: "visual" (photo proof), "grounded" (photo + 2–3 sentence summary for reading/study/craft work), or "reflection" (text-only personal insight).
- Provide a witty 1-sentence "gm_note" explaining your appraisal.`;

  const prompt = `Hero Occupation: ${input.occupation || "Adventurer"}
Daily Time Budget: ${input.dailyTimeBudget}
Quest Title: ${input.title}
Quest Description: ${input.description || "(No description provided yet)"}

Return ONLY the structured JSON appraisal.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.3,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          stat_type: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          verification_mode: { type: Type.STRING },
          gm_note: { type: Type.STRING },
        },
        required: ["stat_type", "difficulty", "verification_mode", "gm_note"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty quest appraisal.");
  }

  const parsed = JSON.parse(rawText) as {
    stat_type?: string;
    difficulty?: string;
    verification_mode?: string;
    gm_note?: string;
  };

  return {
    statType: sanitizeStat(parsed.stat_type, "INT"),
    difficulty: sanitizeDifficulty(parsed.difficulty, "medium"),
    verificationMode: sanitizeMode(parsed.verification_mode, "visual"),
    gmNote:
      parsed.gm_note?.trim() ||
      "Appraised by the Guild Scale for fair effort and XP.",
    usedMockGm: false,
  };
}

// ============================================================================
// PATCH 3: RESOURCE-TO-QUEST GENERATOR (Gemini + Smart Mock Parser)
// ============================================================================

export interface GenerateQuestsFromResourceInput {
  resourceText: string;
  occupation: string;
  dailyTimeBudget: DailyTimeBudget;
  forceMock?: boolean;
}

export function generateMockQuestsFromResource(
  input: GenerateQuestsFromResourceInput
): GenerateQuestsApiResponse {
  const lines = input.resourceText
    .split(/\n+/)
    .map((line) =>
      line
        .replace(/^[\s\-*•\d.)\]]+/, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((line) => line.length >= 4);

  const items =
    lines.length >= 2
      ? lines.slice(0, 5)
      : input.resourceText
          .split(/[,;.!?]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 4)
          .slice(0, 4);

  const usable =
    items.length > 0
      ? items
      : [
          "Core Resource Study Session",
          "Hands-On Practice Drill",
          "Key Takeaways Reflection",
        ];

  const drafts: QuestDraft[] = usable.slice(0, 5).map((item, idx) => {
    const appraised = appraiseQuestMock({
      title: item,
      description: item,
      occupation: input.occupation,
      dailyTimeBudget: input.dailyTimeBudget,
    });

    const cleanTitle =
      item.length > 48 ? `${item.slice(0, 45).trim()}...` : item;
    const isWeekly =
      /(week|sunday|milestone|exam|project|menu|chapter \d|part \d)/i.test(
        item
      ) && idx === usable.length - 1;

    const description =
      appraised.verificationMode === "grounded"
        ? `Work through "${item}" and submit a photo of your notes/work plus a 2–3 sentence summary of what you learned.`
        : appraised.verificationMode === "reflection"
          ? `Complete "${item}" and record a concrete 2–3 sentence personal reflection on your takeaway.`
          : `Execute "${item}" with focus and snap quick visual proof once completed.`;

    return {
      title: cleanTitle,
      description: description.slice(0, 260),
      statType: appraised.statType,
      difficulty: appraised.difficulty,
      frequency: isWeekly ? "weekly" : "daily",
      verificationMode: appraised.verificationMode,
    };
  });

  // Ensure at least 3 drafts if the user pasted a very short 1-line resource
  while (drafts.length < 3) {
    const seedTopic = usable[0].slice(0, 36);
    if (drafts.length === 1) {
      drafts.push({
        title: `Practice Drill: ${seedTopic}`,
        description: `Apply one concrete technique from "${seedTopic}" in a focused hands-on session and upload proof.`,
        statType: "STR",
        difficulty: "medium",
        frequency: "daily",
        verificationMode: "visual",
      });
    } else {
      drafts.push({
        title: `Synthesis Check: ${seedTopic}`,
        description: `Reflect in 2–3 sentences on what clicked and what still needs practice from "${seedTopic}".`,
        statType: "WIS",
        difficulty: "easy",
        frequency: "daily",
        verificationMode: "reflection",
      });
    }
  }

  return {
    drafts,
    gmSummary: `Forged ${drafts.length} actionable quests from your scroll, calibrated to your ${input.dailyTimeBudget} daily budget.`,
    usedMockGm: true,
  };
}

export async function generateQuestsFromResourceWithGemini(
  input: GenerateQuestsFromResourceInput
): Promise<GenerateQuestsApiResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (input.forceMock || !apiKey) {
    return generateMockQuestsFromResource(input);
  }

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `You are the 16-bit Pixel RPG Game Master for "Pixel Quest".
The user has pasted a personal resource (such as a book's table of contents, workout routine, recipe list, study syllabus, or free-form goal).
Break it into 3 to 5 concrete, actionable RPG quest drafts calibrated to the hero's occupation and daily time budget.
Each quest MUST have:
- title (crisp, motivating, <= 60 chars)
- description (clear actionable completion criteria, <= 220 chars)
- statType: "STR" | "INT" | "WIS" | "VIT"
- difficulty: "easy" | "medium" | "hard" (fairly appraised — never inflate trivial tasks)
- frequency: "daily" | "weekly"
- verificationMode: "visual" | "grounded" | "reflection"
Also provide a short 1-sentence "gm_summary".`;

  const prompt = `Hero Occupation: ${input.occupation || "Adventurer"}
Daily Time Budget: ${input.dailyTimeBudget}
Pasted Resource:
"""
${input.resourceText.trim().slice(0, 4000)}
"""

Generate 3–5 concrete RPG quest drafts in JSON.`;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      temperature: 0.5,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          gm_summary: { type: Type.STRING },
          drafts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                statType: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                frequency: { type: Type.STRING },
                verificationMode: { type: Type.STRING },
              },
              required: [
                "title",
                "description",
                "statType",
                "difficulty",
                "frequency",
                "verificationMode",
              ],
            },
          },
        },
        required: ["gm_summary", "drafts"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty resource quest generation.");
  }

  const parsed = JSON.parse(rawText) as {
    gm_summary?: string;
    drafts?: Array<Partial<QuestDraft>>;
  };

  const drafts = (parsed.drafts ?? [])
    .map(sanitizeQuestDraft)
    .filter((q): q is QuestDraft => Boolean(q))
    .slice(0, 5);

  if (drafts.length === 0) {
    return generateMockQuestsFromResource(input);
  }

  return {
    drafts,
    gmSummary:
      parsed.gm_summary?.trim() ||
      `Forged ${drafts.length} quests from your resource!`,
    usedMockGm: false,
  };
}
