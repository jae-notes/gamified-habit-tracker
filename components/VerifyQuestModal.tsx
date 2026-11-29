"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpenCheck,
  Camera,
  CheckCircle2,
  Feather,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  DIFFICULTY_CONFIG,
  STAT_CONFIG,
  VERIFICATION_MODE_CONFIG,
} from "@/lib/rpg";
import type { Quest, VerifyQuestApiResponse } from "@/lib/types";

interface VerifyQuestModalProps {
  quest: Quest | null;
  mockGmMode: boolean;
  allowRepeat: boolean;
  onClose: () => void;
  onVerifiedResponse: (response: VerifyQuestApiResponse) => void;
}

/**
 * Downscales large uploaded photos in the browser to keep base64 payload crisp & fast for Gemini.
 */
async function compressImageToDataUrl(
  file: File
): Promise<{ dataUrl: string; mimeType: string }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type || "image/jpeg" });
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const jpegUrl = canvas.toDataURL("image/jpeg", 0.85);
      resolve({ dataUrl: jpegUrl, mimeType: "image/jpeg" });
    };
    img.onerror = () =>
      resolve({ dataUrl: rawDataUrl, mimeType: file.type || "image/jpeg" });
    img.src = rawDataUrl;
  });
}

/**
 * Generates a crisp procedural retro pixel-art sample PNG for quick Mock GM testing.
 */
function generateSampleProofPng(questTitle: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, 480, 300);
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 456, 276);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "bold 20px monospace";
  ctx.fillText("SAMPLE HABIT PROOF SNAPSHOT", 48, 80);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "16px monospace";
  ctx.fillText(`Quest: ${questTitle.slice(0, 34)}`, 48, 130);
  ctx.fillStyle = "#4ade80";
  ctx.fillText("Status: Completed & Captured!", 48, 175);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px monospace";
  ctx.fillText("Generated locally for Mock GM Mode testing", 48, 235);
  return canvas.toDataURL("image/png");
}

export function VerifyQuestModal({
  quest,
  mockGmMode,
  allowRepeat,
  onClose,
  onVerifiedResponse,
}: VerifyQuestModalProps) {
  const [proofText, setProofText] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gmResponse, setGmResponse] = useState<VerifyQuestApiResponse | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Reset form only when switching to a different quest
  useEffect(() => {
    setProofText("");
    setImageDataUrl(null);
    setImageMimeType("image/jpeg");
    setError(null);
    setGmResponse(null);
  }, [quest?.id]);

  if (!quest) return null;

  const mode = quest.verificationMode;
  const modeMeta = VERIFICATION_MODE_CONFIG[mode];
  const statMeta = STAT_CONFIG[quest.statType];
  const diffMeta = DIFFICULTY_CONFIG[quest.difficulty];
  const needsImage = mode === "visual" || mode === "grounded";
  const words = proofText.trim().split(/\s+/).filter(Boolean).length;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageDataUrl(compressed.dataUrl);
      setImageMimeType(compressed.mimeType);
    } catch {
      setError("Could not read that image. Please try another photo.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quest) return;

    if (needsImage && !imageDataUrl) {
      setError("Please upload a proof image before consulting the Game Master.");
      return;
    }
    if ((mode === "grounded" || mode === "reflection") && !proofText.trim()) {
      setError(
        mode === "grounded"
          ? "Please write a 2–3 sentence summary of what is shown in your image."
          : "Please share a genuine personal reflection before submitting."
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/verify-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questId: quest.id,
          proofText,
          imageBase64: imageDataUrl,
          imageMimeType,
          forceMock: mockGmMode,
          allowRepeat,
        }),
      });

      const data = (await res.json()) as VerifyQuestApiResponse & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Verification request failed.");
        return;
      }

      setGmResponse(data);
      onVerifiedResponse(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the Game Master. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const passed = gmResponse?.result.verified === true;
  const rejected = gmResponse?.result.verified === false;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
    >
      <div className="pixel-panel w-full max-w-xl max-h-[92vh] overflow-y-auto p-5 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#2a3356] pb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono border ${modeMeta.badgeClass}`}
              >
                {mode === "visual" && <Camera className="h-3 w-3" />}
                {mode === "grounded" && <BookOpenCheck className="h-3 w-3" />}
                {mode === "reflection" && <Feather className="h-3 w-3" />}
                {modeMeta.label}
              </span>
              <span
                className={`px-2 py-0.5 text-[9px] font-pixel border ${statMeta.badgeClass}`}
              >
                {statMeta.label} · {diffMeta.baseXp} XP
              </span>
              {mockGmMode && (
                <span className="px-2 py-0.5 text-[9px] font-pixel bg-fuchsia-950 border border-fuchsia-400 text-fuchsia-200">
                  MOCK GM
                </span>
              )}
            </div>
            <h2
              id="verify-modal-title"
              className="font-pixel text-xs sm:text-sm text-amber-300 mt-2 leading-relaxed"
            >
              {quest.title}
            </h2>
            <p className="text-xs text-slate-300 mt-1">{quest.description}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close verification modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* GM Verified Celebration State */}
        {passed && gmResponse ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 bg-emerald-950/70 border-2 border-emerald-400 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-pixel text-xs text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  QUEST VERIFIED!
                </span>
                <span className="px-2 py-0.5 bg-[#0c0e1a] border border-emerald-400 text-emerald-300 font-pixel text-[10px]">
                  QUALITY {gmResponse.result.quality_score}/10
                </span>
              </div>

              <blockquote className="text-sm text-amber-100 bg-[#0e1522] border-l-4 border-amber-400 p-3 italic leading-relaxed">
                &ldquo;{gmResponse.result.gm_comment}&rdquo;
              </blockquote>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="pixel-panel-inset p-2">
                  <div className="font-pixel text-xs text-cyan-300">
                    +{gmResponse.result.xp_awarded} XP
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {gmResponse.streakMultiplier.toFixed(1)}x Streak
                  </div>
                </div>
                <div className="pixel-panel-inset p-2">
                  <div
                    className="font-pixel text-xs"
                    style={{ color: statMeta.color }}
                  >
                    +{gmResponse.result.stat_gain} {quest.statType}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {statMeta.fullName}
                  </div>
                </div>
                <div className="pixel-panel-inset p-2">
                  <div className="font-pixel text-xs text-emerald-400">
                    {gmResponse.hpChange >= 0
                      ? `+${gmResponse.hpChange} HP`
                      : `${gmResponse.hpChange} HP`}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Vitality Restored
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn bg-emerald-400 text-[#0c0e1a] px-5 py-2.5 font-pixel text-[10px] cursor-pointer"
              >
                CLAIM REWARDS
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Rejection Feedback (Draft Preserved!) */}
            {rejected && gmResponse && (
              <div className="p-3.5 bg-rose-950/75 border-2 border-rose-500 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-rose-300">
                    <AlertTriangle className="h-4 w-4" />
                    PROOF REJECTED ({gmResponse.hpChange} HP)
                  </span>
                  <span className="text-[10px] font-mono text-rose-200">
                    Score: {gmResponse.result.quality_score}/10
                  </span>
                </div>
                <p className="text-xs text-amber-100 italic">
                  &ldquo;{gmResponse.result.gm_comment}&rdquo;
                </p>
                {gmResponse.result.rejection_tip && (
                  <div className="text-xs text-rose-100 bg-[#1a0d16] border border-rose-500/50 p-2">
                    <strong className="text-amber-300">GM Tip:</strong>{" "}
                    {gmResponse.result.rejection_tip}
                  </div>
                )}
                <p className="text-[11px] text-slate-300">
                  Your draft has been preserved below — improve it and retry!
                </p>
              </div>
            )}

            {error && (
              <div className="p-2.5 bg-rose-950/90 border-2 border-rose-500 text-rose-200 text-xs">
                {error}
              </div>
            )}

            {/* Image Upload (for visual & grounded modes) */}
            {needsImage && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-pixel text-[9px] text-cyan-300">
                    {mode === "grounded"
                      ? "1. UPLOAD STUDY / WORK PHOTO (REQUIRED)"
                      : "UPLOAD HABIT PROOF PHOTO (REQUIRED)"}
                  </label>
                  {mockGmMode && !imageDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageDataUrl(generateSampleProofPng(quest.title));
                        setImageMimeType("image/png");
                        setError(null);
                      }}
                      className="text-[10px] font-mono text-fuchsia-300 hover:text-fuchsia-200 underline cursor-pointer"
                    >
                      Use sample test image
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {imageDataUrl ? (
                  <div className="relative pixel-panel-inset p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageDataUrl}
                      alt="Habit proof preview"
                      className="w-full max-h-56 object-contain bg-black/50"
                    />
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] text-cyan-300 hover:underline cursor-pointer"
                      >
                        Change photo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageDataUrl(null);
                          if (fileInputRef.current)
                            fileInputRef.current.value = "";
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="pixel-panel-inset border-dashed border-2 border-[#47568a] hover:border-cyan-400 p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
                  >
                    <ImagePlus className="h-7 w-7 text-cyan-400" />
                    <span className="font-pixel text-[9px] text-slate-200">
                      CLICK TO ATTACH PROOF PHOTO
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {mode === "grounded"
                        ? "Book page, code editor, or study notes — the GM will read and cross-check it."
                        : "Gym setup, healthy meal, tidy desk, or activity snapshot."}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Text Input (adapts by verification mode) */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="proof-text"
                  className="font-pixel text-[9px] text-slate-200"
                >
                  {mode === "visual" && "OPTIONAL SHORT NOTE"}
                  {mode === "grounded" &&
                    "2. YOUR 2–3 SENTENCE SUMMARY (REQUIRED)"}
                  {mode === "reflection" &&
                    "PERSONAL REFLECTION (REQUIRED)"}
                </label>
                <span className="text-[11px] text-slate-400">
                  {words} {words === 1 ? "word" : "words"}
                </span>
              </div>

              <textarea
                id="proof-text"
                rows={mode === "visual" ? 2 : 4}
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder={
                  mode === "visual"
                    ? "Optional: Add quick context (e.g., '3 sets of pull-ups + 20m run')."
                    : mode === "grounded"
                      ? "Summarize in 2–3 sentences what you studied or built in the attached image. The AI GM will cross-check your summary against the photo!"
                      : "Share a concrete reflection (2–3 sentences). Avoid one-word answers like 'done' or 'good' — what did you notice or learn?"
                }
                className="pixel-panel-inset px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-y"
              />
            </div>

            {/* Submit Bar */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2a3356]">
              <span className="text-[11px] text-slate-400">
                {mode === "grounded"
                  ? "OCR + summary cross-check active"
                  : mode === "reflection"
                    ? "Low-effort answers will be rejected"
                    : "Visual verification via AI GM"}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-3 py-2 border-2 border-slate-600 bg-slate-900 text-slate-300 font-pixel text-[9px] hover:bg-slate-800 cursor-pointer"
                >
                  CLOSE
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="pixel-btn inline-flex items-center gap-2 bg-amber-400 text-[#0c0e1a] px-4 py-2 font-pixel text-[10px] cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      SCRYING...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      SUBMIT TO GM
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
