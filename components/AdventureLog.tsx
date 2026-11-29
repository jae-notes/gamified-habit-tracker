"use client";

import React, { useState } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Scroll,
  XCircle,
} from "lucide-react";
import { STAT_CONFIG } from "@/lib/rpg";
import type { QuestLog } from "@/lib/types";

interface AdventureLogProps {
  logs: QuestLog[];
  /** When true (mobile Log tab), stays open and renders cleanly for full-page scroll */
  standalone?: boolean;
}

function formatLogDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdventureLog({ logs, standalone = false }: AdventureLogProps) {
  const [open, setOpen] = useState(true);
  const [showRejected, setShowRejected] = useState(false);

  const verifiedLogs = logs.filter((l) => l.verified);
  const visibleLogs = showRejected ? logs : verifiedLogs;
  const totalLoggedXp = verifiedLogs.reduce((acc, l) => acc + l.xpAwarded, 0);
  const isExpanded = standalone ? true : open;

  return (
    <section className="pixel-panel overflow-hidden">
      {standalone ? (
        <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2 flex-wrap border-b-2 border-[#2a3356]">
          <div className="flex items-center gap-2">
            <Scroll className="h-4 w-4 text-purple-400 shrink-0" />
            <h2 className="font-pixel text-[11px] text-purple-300 tracking-wide">
              ADVENTURE LOG
            </h2>
          </div>
          <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0e1120] border border-[#2a3356] text-slate-300">
            {verifiedLogs.length} verified · +{totalLoggedXp} XP
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#1b213b] transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            <Scroll className="h-4 w-4 text-purple-400 shrink-0" />
            <h2 className="font-pixel text-[11px] text-purple-300 tracking-wide">
              ADVENTURE LOG
            </h2>
            <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0e1120] border border-[#2a3356] text-slate-300">
              {verifiedLogs.length} verified · +{totalLoggedXp} XP
            </span>
          </div>

          <span className="text-slate-400">
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>
      )}

      {isExpanded && (
        <div
          className={`${
            standalone ? "" : "border-t-2 border-[#2a3356]"
          } p-4 sm:p-5 flex flex-col gap-3`}
        >
          {logs.length > verifiedLogs.length && (
            <div className="flex justify-end">
              <label className="inline-flex items-center gap-2 text-[11px] text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showRejected}
                  onChange={(e) => setShowRejected(e.target.checked)}
                  className="accent-purple-400"
                />
                Show rejected attempts ({logs.length - verifiedLogs.length})
              </label>
            </div>
          )}

          {visibleLogs.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              No verified adventures recorded yet. Complete a quest to etch your
              first chronicle!
            </p>
          ) : (
            /* Full-page natural flow — no fixed-height inner scrollbar / Safari scroll trap */
            <div className="flex flex-col gap-2.5">
              {visibleLogs.map((log) => {
                const statMeta = log.statType
                  ? STAT_CONFIG[log.statType]
                  : null;
                return (
                  <div
                    key={log.id}
                    className={`pixel-panel-inset p-3 flex flex-col gap-2 ${
                      log.verified
                        ? "border-l-4 border-l-emerald-400"
                        : "border-l-4 border-l-rose-500 opacity-80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        {log.verified ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                        )}
                        <span className="font-pixel text-[10px] text-white truncate">
                          {log.questTitle ?? `Quest #${log.questId}`}
                        </span>
                        {statMeta && (
                          <span
                            className={`px-1.5 py-0.5 text-[9px] font-pixel border ${statMeta.badgeClass}`}
                          >
                            {statMeta.label}
                          </span>
                        )}
                        {log.hasImage && (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] text-cyan-300"
                            title="Included visual proof"
                          >
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {log.verified ? (
                          <span className="font-pixel text-[10px] text-cyan-300">
                            +{log.xpAwarded} XP
                          </span>
                        ) : (
                          <span className="font-pixel text-[9px] text-rose-400">
                            REJECTED
                          </span>
                        )}
                        <span className="text-[10px] text-slate-500">
                          {formatLogDate(log.completedAt)}
                        </span>
                      </div>
                    </div>

                    <blockquote className="text-xs text-amber-200/95 bg-[#15192d] border-l-2 border-amber-400/70 px-2.5 py-1.5 italic">
                      &ldquo;{log.gmComment}&rdquo;
                    </blockquote>

                    {log.proofText && (
                      <p className="text-[11px] text-slate-400">
                        Proof: {log.proofText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
