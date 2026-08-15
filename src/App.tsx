import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Building2,
  Send,
  Bot,
  User,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  RefreshCw,
  HelpCircle,
  Network,
  TrendingUp,
  Award,
  ChevronRight,
  BookOpen,
  Sun,
  Moon,
  Search,
  ArrowLeft,
  ClipboardList,
  Sparkles,
  TrendingDown,
  Compass,
  Calendar,
  Lightbulb,
  Check,
  Zap,
  ClipboardCheck
} from "lucide-react";
import { QUESTION_GROUPS, Question, SurveySession, Industry, Solution, isExclusiveNoneOption } from "./types";
import { motion, AnimatePresence } from "motion/react";

// ==========================================
// ROUTING HELPERS (pushState-based SPA routing)
// ==========================================
type AppView = "survey" | "result";

function getInitialView(): AppView {
  const path = window.location.pathname;
  if (path === "/result") return "result";
  return "survey";
}

function pushView(view: AppView) {
  const url = view === "result" ? "/result" : "/survey";
  if (window.location.pathname !== url) {
    window.history.pushState({ view }, "", url);
  }
}

// Helper functions to format and style Agent responses (Markdown parsing)
function parseInlineMarkdown(text: string): React.ReactNode[] {
  // Pattern to target **bold**, *italic*, `code`
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const boldText = part.slice(2, -2);
      return (
        <strong
          key={index}
          className="font-bold text-slate-900 dark:text-white"
        >
          {boldText}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      const italicText = part.slice(1, -1);
      return (
        <em key={index} className="italic text-slate-800 dark:text-slate-100 font-medium">
          {italicText}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      const codeText = part.slice(1, -1);
      return (
        <code key={index} className="font-mono text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-205 px-1 py-0.5 rounded">
          {codeText}
        </code>
      );
    }
    return part;
  });
}

function parseAgentMessage(text: string): React.ReactNode {
  if (!text) return null;

  // Split by newline to respect proper paragraph breaks or item listings
  const lines = text.split("\n");

  return (
    <div className="space-y-2.5">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          // Empty line acts as a visual spacer
          return <div key={lineIdx} className="h-2" />;
        }

        // 1. Check for headers (e.g. #, ##, ###, ####, #####)
        const header1Match = trimmed.match(/^#\s+(.*)$/);
        const header2Match = trimmed.match(/^##\s+(.*)$/);
        const header3Match = trimmed.match(/^###\s+(.*)$/);
        const header4Match = trimmed.match(/^####\s+(.*)$/);

        if (header1Match) {
          return (
            <h1 key={lineIdx} className="text-md font-black text-slate-900 dark:text-white pt-4 pb-1.5 border-b border-slate-200 dark:border-slate-800 uppercase tracking-wide">
              {parseInlineMarkdown(header1Match[1])}
            </h1>
          );
        }
        if (header2Match) {
          return (
            <h2 key={lineIdx} className="text-[13.5px] font-bold text-indigo-600 dark:text-indigo-400 pt-3 pb-1 border-b border-slate-100 dark:border-slate-800/60 uppercase tracking-wide">
              {parseInlineMarkdown(header2Match[1])}
            </h2>
          );
        }
        if (header3Match) {
          return (
            <h3 key={lineIdx} className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100 pt-2 pb-0.5">
              {parseInlineMarkdown(header3Match[1])}
            </h3>
          );
        }
        if (header4Match) {
          return (
            <h4 key={lineIdx} className="text-xs font-semibold text-slate-700 dark:text-slate-200 pt-1">
              {parseInlineMarkdown(header4Match[1])}
            </h4>
          );
        }

        // 2. Check for blockquotes (e.g. > Quote)
        const quoteMatch = trimmed.match(/^>\s+(.*)$/);
        if (quoteMatch) {
          return (
            <blockquote key={lineIdx} className="pl-3.5 border-l-[3px] border-blue-500/60 dark:border-blue-400/50 italic text-slate-500 dark:text-slate-400 py-0.5 bg-slate-50/50 dark:bg-slate-900/30 rounded-r-lg px-2">
              {parseInlineMarkdown(quoteMatch[1])}
            </blockquote>
          );
        }

        // 3. Check for dividers
        if (trimmed === "---" || trimmed === "***" || trimmed === "--- ") {
          return <hr key={lineIdx} className="my-4 border-slate-200 dark:border-slate-800/80" />;
        }

        // 4. Check for bullet lists starting with "-", "*", or "•"
        const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          const content = bulletMatch[1];
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-2">
              <span className="text-blue-500 dark:text-blue-400 font-bold select-none mt-1 shrink-0">•</span>
              <span className="flex-1 text-slate-700 dark:text-slate-200 text-[12px] md:text-[12.5px] leading-relaxed">
                {parseInlineMarkdown(content)}
              </span>
            </div>
          );
        }

        // 5. Check for numbered lists starting with "1.", "2.", etc.
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          const numPrefix = numMatch[1];
          const content = numMatch[2];
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold font-mono text-[11px] select-none mt-0.5 shrink-0">
                {numPrefix}.
              </span>
              <span className="flex-1 text-slate-700 dark:text-slate-200 text-[12px] md:text-[12.5px] leading-relaxed">
                {parseInlineMarkdown(content)}
              </span>
            </div>
          );
        }

        // 6. Standard paragraph
        return (
          <p key={lineIdx} className="text-slate-700 dark:text-slate-200 text-[12px] md:text-[12.5px] leading-relaxed">
            {parseInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

// ============================================================================
interface ReportLine {
  text: string;
  trimmed: string;
  indent: number;
}

interface ReportSection {
  level: number;
  title: string;
  lines: ReportLine[];
}

function detectAdvisorSection(line: string): number | null {
  const normalized = line.toUpperCase().replace(/\*/g, "").trim();
  if (normalized.includes("TỔNG QUAN ĐÁNH GIÁ")) return 1;
  if (normalized.includes("PHÂN TÍCH ĐIỂM MẠNH")) return 2;
  if (normalized.includes("PHÂN TÍCH ĐIỂM YẾU")) return 3;
  if (normalized.includes("ĐỊNH VỊ CẤP ĐỘ") || normalized.includes("ĐỊNH VỊ CẤP ĐỘ VÀ SO SÁNH")) return 4;
  if (normalized.includes("LỘ TRÌNH CHUYỂN ĐỔI SỐ")) return 5;
  if (normalized.includes("ĐỀ XUẤT GIẢI PHÁP")) return 6;
  return null;
}

function getIndentLevel(line: string): number {
  const match = line.match(/^(\s*)/);
  if (!match) return 0;

  const whitespace = match[1];
  let spaces = 0;
  for (const char of whitespace) {
    if (char === '\t') {
      spaces += 2;
    } else if (char === ' ') {
      spaces += 1;
    }
  }
  return Math.floor(spaces / 2);
}

function parseReportToSections(text: string): ReportSection[] {
  if (!text) return [];
  const lines = text.split("\n");
  const parsedSections: ReportSection[] = [];
  let currentSection: ReportSection = { level: 0, title: "Tóm tắt & Giới thiệu", lines: [] };

  for (const line of lines) {
    const trimmed = line.trim();
    const matchedSec = detectAdvisorSection(trimmed);

    const isHeaderLine = matchedSec !== null && (
      trimmed.startsWith("#") ||
      trimmed.startsWith("*") ||
      /^\d+\./.test(trimmed) ||
      trimmed.startsWith("-")
    );

    if (isHeaderLine) {
      if (currentSection.lines.length > 0 || currentSection.level > 0) {
        parsedSections.push(currentSection);
      }

      let cleanTitle = trimmed
        .replace(/^[#\s\d.*•\-+]+/g, "")
        .replace(/\*\*+/g, "")
        .trim();

      currentSection = { level: matchedSec, title: cleanTitle, lines: [] };
    } else {
      const indent = getIndentLevel(line);
      currentSection.lines.push({ text: line, trimmed, indent });
    }
  }
  parsedSections.push(currentSection);
  return parsedSections.filter(s => s.lines.some(l => l.trimmed) || s.level > 0);
}

function renderReportInline(text: string): React.ReactNode {
  return parseInlineMarkdown(text);
}

function renderReportLine(line: ReportLine, sectionLevel: number, key: string | number): React.ReactNode {
  const trimmed = line.trimmed;
  if (!trimmed) return <div key={key} className="h-2" />;

  let indentClass = "";
  if (line.indent === 1) indentClass = "pl-4 md:pl-5 border-l border-slate-200/60 dark:border-slate-800 ml-2 my-1";
  else if (line.indent === 2) indentClass = "pl-8 md:pl-10 border-l-2 border-slate-300/40 dark:border-slate-700 ml-4 my-1.5";
  else if (line.indent >= 3) indentClass = "pl-12 md:pl-15 border-l-2 border-slate-300/20 dark:border-slate-700/60 ml-6 my-2";

  let node: React.ReactNode;

  // 1. Subheaders
  const headerMatch = trimmed.match(/^(#{2,4})\s+(.*)$/);
  if (headerMatch) {
    const title = headerMatch[2].replace(/\*\*+/g, "").trim();
    node = (
      <h4 className="text-[13px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mt-5 mb-3 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-1.5">
        <span className="w-1.5 h-3 bg-indigo-500 rounded-full" />
        {title}
      </h4>
    );
  }

  // 2. Blockquotes
  else if (trimmed.startsWith(">")) {
    const quoteMatch = trimmed.match(/^>\s+(.*)$/);
    node = (
      <blockquote className="pl-4 border-l-4 border-indigo-500/50 dark:border-indigo-400/50 italic text-slate-600 dark:text-slate-400 py-2.5 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-r-2xl my-3 px-3">
        {renderReportInline(quoteMatch ? quoteMatch[1] : trimmed.substring(1))}
      </blockquote>
    );
  }

  // 3. Dividers
  else if (trimmed === "---" || trimmed === "***") {
    node = <hr className="my-4 border-slate-100 dark:border-slate-800/60" />;
  }

  // 4. Bullet lists
  else if (trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.startsWith("•")) {
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    const content = bulletMatch ? bulletMatch[1] : trimmed;

    // Strengths
    if (sectionLevel === 2) {
      node = (
        <div className="flex items-start gap-3 p-3 bg-emerald-50/15 dark:bg-emerald-950/5 border border-emerald-100/50 dark:border-emerald-950/25 rounded-2xl my-2 shadow-sm transition hover:shadow-md hover:border-emerald-200/50 dark:hover:border-emerald-800/30">
          <div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 shadow-sm">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 text-slate-700 dark:text-slate-300 text-[13.5px] leading-relaxed text-justify">
            {renderReportInline(content)}
          </span>
        </div>
      );
    }

    // Weaknesses
    else if (sectionLevel === 3) {
      node = (
        <div className="flex items-start gap-3 p-3 bg-rose-50/15 dark:bg-rose-950/5 border border-rose-100/50 dark:border-rose-950/25 rounded-2xl my-2 shadow-sm transition hover:shadow-md hover:border-rose-200/50 dark:hover:border-rose-800/30">
          <div className="p-1 rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 shadow-sm">
            <TrendingDown className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 text-slate-700 dark:text-slate-300 text-[13.5px] leading-relaxed text-justify">
            {renderReportInline(content)}
          </span>
        </div>
      );
    }

    // Solutions (fallback / direct bullet)
    else if (sectionLevel === 6) {
      const solutionMatch = content.match(/^\*\*([^*:\n]+)\*\*:\s*(.*)$/);
      if (solutionMatch) {
        node = (
          <div className="p-4 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100/60 dark:border-slate-800/80 shadow-sm flex items-start gap-4 transition hover:shadow-md hover:border-teal-200/50 dark:hover:border-teal-900/30 group">
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0 shadow-sm group-hover:scale-110 transition duration-200">
              <Lightbulb className="w-4.5 h-4.5" />
            </div>
            <div>
              <h5 className="text-[13.5px] font-bold text-slate-800 dark:text-slate-200 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-200">
                {solutionMatch[1]}
              </h5>
              <p className="text-[12.5px] md:text-[13px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed text-justify">
                {renderReportInline(solutionMatch[2])}
              </p>
            </div>
          </div>
        );
      } else {
        node = (
          <div className="flex items-start gap-2.5 pl-3 py-1">
            <span className="text-slate-400 dark:text-slate-500 font-bold select-none mt-2.5 shrink-0 w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            <span className="flex-1 text-slate-700 dark:text-slate-300 text-[13.5px] leading-relaxed text-justify">
              {renderReportInline(content)}
            </span>
          </div>
        );
      }
    }

    // Default bullet style
    else {
      node = (
        <div className="flex items-start gap-2.5 pl-3 py-1">
          <span className="text-slate-400 dark:text-slate-500 font-bold select-none mt-2.5 shrink-0 w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
          <span className="flex-1 text-slate-700 dark:text-slate-300 text-[13.5px] leading-relaxed text-justify">
            {renderReportInline(content)}
          </span>
        </div>
      );
    }
  }

  // 5. Numbered Lists
  else if (/^\d+\./.test(trimmed)) {
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    const numPrefix = numMatch ? numMatch[1] : "1";
    const content = numMatch ? numMatch[2] : trimmed;

    node = (
      <div className="flex items-start gap-3 pl-2 py-1.5">
        <span className="text-indigo-600 dark:text-indigo-400 font-bold font-mono text-[13px] select-none mt-0.5 shrink-0 bg-indigo-50 dark:bg-indigo-950/40 w-5 h-5 rounded-full flex items-center justify-center border border-indigo-100 dark:border-indigo-900/30 shadow-sm">
          {numPrefix}
        </span>
        <span className="flex-1 text-slate-700 dark:text-slate-300 text-[13.5px] leading-relaxed text-justify">
          {renderReportInline(content)}
        </span>
      </div>
    );
  }

  // 6. Paragraph
  else {
    node = (
      <p className="text-slate-700 dark:text-slate-300 text-[13.5px] md:text-[14px] leading-relaxed mb-3 text-justify">
        {renderReportInline(trimmed)}
      </p>
    );
  }

  if (indentClass) {
    return (
      <div key={key} className={indentClass}>
        {node}
      </div>
    );
  }

  return <div key={key}>{node}</div>;
}

function renderRoadmapSection(lines: ReportLine[]): React.ReactNode {
  interface RoadmapPhase {
    title: string;
    description: string;
    bullets: ReportLine[];
  }

  const phases: RoadmapPhase[] = [];
  let currentPhase: RoadmapPhase | null = null;
  const generalLines: ReportLine[] = [];

  for (const line of lines) {
    const trimmed = line.trimmed;
    if (!trimmed) continue;

    const isPhase = trimmed.includes("Ngắn hạn") || trimmed.includes("Trung hạn") || trimmed.includes("Dài hạn");
    const isPhaseStart = isPhase && (
      trimmed.startsWith("-") ||
      trimmed.startsWith("*") ||
      /^\d/.test(trimmed) ||
      trimmed.startsWith("**") ||
      trimmed.startsWith("###")
    );

    if (isPhaseStart) {
      let title = "Hạng mục";
      if (trimmed.includes("Ngắn hạn")) title = "Ngắn hạn (0 - 6 tháng)";
      else if (trimmed.includes("Trung hạn")) title = "Trung hạn (6 - 18 tháng)";
      else if (trimmed.includes("Dài hạn")) title = "Dài hạn (18 - 36 tháng)";

      let description = trimmed
        .replace(/^[#\s\d.*•\-+]+/g, "")
        .replace(/^(Ngắn hạn|Trung hạn|Dài hạn)(?:\s*\([^)]+\))?[:\s*]*/gi, "")
        .trim();

      currentPhase = { title, description, bullets: [] };
      phases.push(currentPhase);
    } else {
      if (currentPhase) {
        currentPhase.bullets.push(line);
      } else {
        generalLines.push(line);
      }
    }
  }

  return (
    <div className="space-y-4">
      {generalLines.length > 0 && (
        <div className="mb-4 space-y-2">
          {generalLines.map((line, idx) => renderReportLine(line, 5, `gen-${idx}`))}
        </div>
      )}

      {phases.length > 0 ? (
        <div className="relative border-l-2 border-amber-200 dark:border-amber-900/40 ml-4 pl-6 space-y-8 my-6">
          {phases.map((phase, idx) => (
            <div key={idx} className="relative">
              <span className="absolute -left-[32px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950 ring-4 ring-white dark:ring-slate-900 border border-amber-500 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              </span>

              <div className="p-4 bg-amber-50/15 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/20 rounded-2xl shadow-sm hover:border-amber-200 dark:hover:border-amber-800/40 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3 pb-2 border-b border-amber-100/30 dark:border-amber-900/10">
                  <h4 className="text-[13.5px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {phase.title}
                  </h4>
                  {phase.description && (
                    <span className="text-[12.5px] text-slate-500 dark:text-slate-400 font-medium">
                      {phase.description}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {phase.bullets.map((bullet, bIdx) => renderReportLine(bullet, 5, `b-${idx}-${bIdx}`))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {lines.map((line, idx) => renderReportLine(line, 5, `fallback-${idx}`))}
        </div>
      )}
    </div>
  );
}

function isMainSolutionStart(line: string): boolean {
  const trimmed = line.trim();
  const bulletMatch = trimmed.match(/^[-*•]\s+\*\*([^*]+)\*\*(.*)$/);
  if (!bulletMatch) return false;

  const title = bulletMatch[1].trim().toLowerCase();

  if (title.includes("mục tiêu") ||
    title.includes("đề xuất") ||
    title.includes("miễn phí") ||
    title.includes("có phí") ||
    title.includes("lợi ích") ||
    title.includes("chi phí")) {
    return false;
  }
  return true;
}

function SolutionCard({ title, items }: { title: string; items: ReportLine[]; key?: any }) {
  return (
    <div className="p-4 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm transition hover:shadow-md hover:border-teal-200/50 dark:hover:border-teal-900/30 group space-y-3">
      <div className="flex items-start gap-2.5">
        <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 shrink-0 shadow-sm group-hover:scale-110 transition duration-200">
          <Lightbulb className="w-4 h-4" />
        </div>
        <h5 className="text-[13.5px] font-bold text-slate-850 dark:text-slate-150 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-200 pt-0.5">
          {title}
        </h5>
      </div>

      <div className="pl-1 space-y-2">
        {items.map((item, idx) => {
          const itemTrimmed = item.trimmed;

          let indentClass = "";
          if (item.indent > 0) {
            if (item.indent === 1) indentClass = "pl-3.5 md:pl-4 border-l border-slate-150 dark:border-slate-855 ml-1";
            else if (item.indent >= 2) indentClass = "pl-6 md:pl-8 border-l-2 border-slate-200 dark:border-slate-700 ml-2";
          }

          const subMatch = itemTrimmed.match(/^(?:[-*•]\s+)?\*\*([^*]+)\*\*[:\s]*(.*)$/);

          let elementNode: React.ReactNode;

          if (subMatch) {
            const label = subMatch[1].trim();
            const val = subMatch[2].trim();

            let badgeBg = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-350";
            if (label.toLowerCase().includes("mục tiêu")) {
              badgeBg = "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300";
            } else if (label.toLowerCase().includes("đề xuất")) {
              badgeBg = "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-350";
            } else if (label.toLowerCase().includes("miễn phí")) {
              badgeBg = "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-350";
            } else if (label.toLowerCase().includes("có phí")) {
              badgeBg = "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-350";
            }

            elementNode = (
              <div className="text-[12.5px] leading-relaxed flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2">
                <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wider shrink-0 w-fit ${badgeBg}`}>
                  {label}
                </span>
                <span className="text-slate-600 dark:text-slate-350 pt-0.5 text-justify">
                  {renderReportInline(val)}
                </span>
              </div>
            );
          } else {
            elementNode = (
              <p className="text-[12.5px] text-slate-600 dark:text-slate-350 leading-relaxed text-justify">
                {renderReportInline(itemTrimmed)}
              </p>
            );
          }

          return (
            <div key={idx} className={indentClass}>
              {elementNode}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function renderSolutionsSection(lines: ReportLine[]): React.ReactNode {
  type Section6Element =
    | { type: "header"; text: string }
    | { type: "paragraph"; text: string }
    | { type: "solution"; title: string; items: ReportLine[] };

  const elements: Section6Element[] = [];
  let activeSolution: { title: string; items: ReportLine[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trimmed;
    if (!trimmed) continue;

    const isHeader = trimmed.startsWith("#") || /^\d+\.\d+\.?\s+/.test(trimmed);

    if (isHeader) {
      activeSolution = null;
      elements.push({ type: "header", text: trimmed });
    } else if (isMainSolutionStart(trimmed)) {
      const match = trimmed.match(/^[-*•]\s+\*\*([^*]+)\*\*(.*)$/);
      const title = match ? match[1].trim() : trimmed;
      const extra = match ? match[2].trim().replace(/^[:\s]+/, "") : "";

      activeSolution = { title, items: [] };
      if (extra) {
        activeSolution.items.push({ text: extra, trimmed: extra, indent: line.indent });
      }
      elements.push({ type: "solution", title, items: activeSolution.items });
    } else {
      if (activeSolution) {
        activeSolution.items.push(line);
      } else {
        elements.push({ type: "paragraph", text: trimmed });
      }
    }
  }

  return (
    <div className="space-y-4">
      {elements.map((el, idx) => {
        if (el.type === "header") {
          const cleanTitle = el.text
            .replace(/^[#\s\d.*•\-+]+/g, "")
            .replace(/\*\*+/g, "")
            .trim();
          return (
            <h4 key={idx} className="text-[13px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mt-6 mb-3 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span className="w-1.5 h-3 bg-teal-500 rounded-full" />
              {cleanTitle}
            </h4>
          );
        }
        if (el.type === "paragraph") {
          return (
            <p key={idx} className="text-slate-700 dark:text-slate-300 text-[13.5px] md:text-[14px] leading-relaxed my-2 text-justify">
              {renderReportInline(el.text)}
            </p>
          );
        }
        if (el.type === "solution") {
          return <SolutionCard key={idx} title={el.title} items={el.items} />;
        }
        return null;
      })}
    </div>
  );
}

interface ReportPanelProps {
  section: ReportSection;
}

function ReportPanel({ section }: ReportPanelProps) {
  if (section.level === 5) {
    return <>{renderRoadmapSection(section.lines)}</>;
  }

  if (section.level === 6) {
    return <>{renderSolutionsSection(section.lines)}</>;
  }

  return (
    <div className="space-y-2">
      {section.lines.map((line, idx) => renderReportLine(line, section.level, idx))}
    </div>
  );
}

interface AdvisorReportContainerProps {
  reportText: string;
}

function AdvisorReportContainer({ reportText }: AdvisorReportContainerProps) {
  const sections = parseReportToSections(reportText);
  const [activeTab, setActiveTab] = useState<number>(() => {
    const firstSec = sections.find(s => s.level > 0);
    return firstSec ? firstSec.level : 1;
  });

  if (sections.length === 0) return null;

  const tabConfig: Record<number, { title: string; icon: React.ReactNode; colorClass: string; activeBg: string; textClass: string }> = {
    0: {
      title: "Mở đầu",
      icon: <Sparkles className="w-4 h-4" />,
      colorClass: "border-indigo-500 text-indigo-600 dark:text-indigo-400",
      activeBg: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500",
      textClass: "text-indigo-600 dark:text-indigo-400"
    },
    1: {
      title: "Tổng quan",
      icon: <FileText className="w-4 h-4" />,
      colorClass: "border-blue-500 text-blue-600 dark:text-blue-400",
      activeBg: "bg-blue-50 dark:bg-blue-950/40 border-blue-500",
      textClass: "text-blue-600 dark:text-blue-400"
    },
    2: {
      title: "Điểm mạnh",
      icon: <Check className="w-4 h-4" />,
      colorClass: "border-emerald-500 text-emerald-600 dark:text-emerald-400",
      activeBg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500",
      textClass: "text-emerald-600 dark:text-emerald-400"
    },
    3: {
      title: "Điểm yếu",
      icon: <TrendingDown className="w-4 h-4" />,
      colorClass: "border-rose-500 text-rose-600 dark:text-rose-400",
      activeBg: "bg-rose-50 dark:bg-rose-950/40 border-rose-500",
      textClass: "text-rose-600 dark:text-rose-400"
    },
    4: {
      title: "So sánh",
      icon: <Compass className="w-4 h-4" />,
      colorClass: "border-purple-500 text-purple-600 dark:text-purple-400",
      activeBg: "bg-purple-50 dark:bg-purple-950/40 border-purple-500",
      textClass: "text-purple-600 dark:text-purple-400"
    },
    5: {
      title: "Lộ trình CĐS",
      icon: <Calendar className="w-4 h-4" />,
      colorClass: "border-amber-500 text-amber-600 dark:text-amber-400",
      activeBg: "bg-amber-50 dark:bg-amber-950/40 border-amber-500",
      textClass: "text-amber-600 dark:text-amber-400"
    },
    6: {
      title: "Giải pháp",
      icon: <Lightbulb className="w-4 h-4" />,
      colorClass: "border-teal-500 text-teal-600 dark:text-teal-400",
      activeBg: "bg-teal-50 dark:bg-teal-950/40 border-teal-500",
      textClass: "text-teal-600 dark:text-teal-400"
    }
  };

  const activeSection = sections.find(s => s.level === activeTab) || sections[0];

  return (
    <div className="w-full space-y-5">
      {/* SCREEN-ONLY: Interactive Dashboard tabs */}
      <div className="no-print w-full">
        {/* Scrollable tab-bar wrapper */}
        <div className="overflow-x-auto scrollbar-none border-b border-slate-100 dark:border-slate-800/80 pb-2">
          <div className="flex gap-1.5 md:gap-2 min-w-max px-1">
            {sections.map((sec) => {
              const conf = tabConfig[sec.level] || tabConfig[0];
              const isActive = activeTab === sec.level;
              return (
                <button
                  key={sec.level}
                  onClick={() => setActiveTab(sec.level)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold cursor-pointer transition-all duration-200 border-2 select-none ${isActive
                    ? `${conf.activeBg} text-slate-800 dark:text-white scale-102 shadow-sm`
                    : 'border-transparent bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                >
                  <span className={isActive ? conf.textClass : "text-slate-400 dark:text-slate-500"}>
                    {conf.icon}
                  </span>
                  <span>{conf.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="mt-5 animate-[fadeIn_0.25s_ease-out]">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <span className={`w-2 h-4 rounded-sm ${activeSection.level === 1 ? 'bg-blue-500' :
                activeSection.level === 2 ? 'bg-emerald-500' :
                  activeSection.level === 3 ? 'bg-rose-500' :
                    activeSection.level === 4 ? 'bg-purple-500' :
                      activeSection.level === 5 ? 'bg-amber-500' :
                        activeSection.level === 6 ? 'bg-teal-500' : 'bg-indigo-500'
                }`} />
              {activeSection.title}
            </h4>
          </div>

          <ReportPanel section={activeSection} />
        </div>
      </div>

      {/* PRINT-ONLY: Sequential clean display for standard printing */}
      <div className="hidden print:block space-y-8 text-black">
        {sections.map((sec) => (
          <div key={sec.level} className="space-y-3 page-break-inside-avoid">
            <h3 className="text-sm font-bold uppercase border-b border-slate-350 pb-1 flex items-center gap-2">
              {sec.level > 0 && `${sec.level}. `}
              {sec.title}
            </h3>
            <div className="text-xs space-y-2">
              {sec.level === 5 ? (
                // roadmap rendering
                sec.lines.map((line, idx) => renderReportLine(line, 5, `print-r-${idx}`))
              ) : (
                sec.lines.map((line, idx) => renderReportLine(line, sec.level, `print-l-${sec.level}-${idx}`))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  // Theme management (Sáng/Tối)
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Session states
  const [taxCode, setTaxCode] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [mainField, setMainField] = useState("Bán lẻ");
  const [session, setSession] = useState<SurveySession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [isLookupLoading, setIsLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupSuccess, setLookupSuccess] = useState(false);
  const [lastLookedUpCode, setLastLookedUpCode] = useState("");

  // Industries & Solutions configuration
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustryId, setSelectedIndustryId] = useState<number>(1);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [selectedSolutions, setSelectedSolutions] = useState<string[]>([]);

  // Scoring states
  const [scoreG2, setScoreG2] = useState<number>(0.0);
  const [scoreG3, setScoreG3] = useState<number>(0.0);
  const [scoreG7, setScoreG7] = useState<number>(0.0);
  const [topsisScore, setTopsisScore] = useState<number>(0.0);
  const [dxLevel, setDxLevel] = useState<string>("Cấp 1: Khởi động");
  const [dxDescription, setDxDescription] = useState<string>(
    "Doanh nghiệp chưa có sự áp dụng công nghệ số rõ nét ở các mảng vận hành chủ chốt, nhận thức về lợi ích của sự dịch chuyển mô hình còn khá sơ lược."
  );
  const [isCompleting, setIsCompleting] = useState(false);
  const [isSurveyCompleted, setIsSurveyCompleted] = useState(false);

  // Conflict detection states
  interface ConflictItem {
    type: "infrastructure" | "strategy" | "dependency";
    severity: "hard" | "soft";
    title: string;
    description: string;
    affected_questions: string[];
  }
  const [conflictResult, setConflictResult] = useState<ConflictItem[]>([]);
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [showConflictPanel, setShowConflictPanel] = useState(false);

  // View routing state (survey / result)
  const [currentView, setCurrentView] = useState<AppView>(getInitialView);

  // Report states
  const [advisorReport, setAdvisorReport] = useState<string | null>(null);

  // Sync browser back/forward buttons with view state
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const state = e.state as { view?: AppView } | null;
      if (state?.view) {
        setCurrentView(state.view);
      } else {
        setCurrentView(getInitialView());
      }
    };
    window.addEventListener("popstate", handlePopState);

    // Replace current history entry with proper state on mount
    window.history.replaceState({ view: currentView }, "", window.location.pathname);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Navigation helpers
  const handleNavigateToResult = useCallback(() => {
    setCurrentView("result");
    pushView("result");
    // Cuộn lên đầu phần content khi chuyển view
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleNavigateToSurvey = useCallback(() => {
    setCurrentView("survey");
    pushView("survey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Form group states
  const [activeTab, setActiveTab] = useState<number>(1);

  // Chatbot states
  const [chatMessage, setChatMessage] = useState("");
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);

  // Debug / Test states
  const [completedSessions, setCompletedSessions] = useState<any[]>([]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 1. Fetch industries on mount
  useEffect(() => {
    fetch("/api/industries")
      .then((res) => res.json())
      .then((data) => {
        if (data.industries) setIndustries(data.industries);
      })
      .catch((err) => console.error("Lỗi lấy danh mục ngành:", err));
  }, []);

  // Fetch completed sessions for debug restore listing
  useEffect(() => {
    if (session) return;
    fetch("/api/completed-sessions")
      .then((res) => res.json())
      .then((data) => {
        if (data.sessions) setCompletedSessions(data.sessions);
      })
      .catch((err) => console.error("Lỗi lấy danh sách session hoàn thành:", err));
  }, [!!session]);

  // Load session from query param if available on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionUrlId = params.get("session_id");
    if (!sessionUrlId) return;

    const restoreSession = async () => {
      setIsLoadingSession(true);
      try {
        const res = await fetch(`/api/session/${sessionUrlId}`);
        if (!res.ok) throw new Error("Không tìm thấy session.");
        const data = await res.json();
        if (data.session) {
          setSession(data.session);
          setSelectedIndustryId(data.session.industry_id || 1);
          if (data.session.answers["7.1"]) {
            setSelectedSolutions(data.session.answers["7.1"]);
          } else {
            setSelectedSolutions([]);
          }
          if (data.session.status === "completed") {
            setIsSurveyCompleted(true);
            if (data.topsis) {
              setTopsisScore(data.topsis.topsisScore);
              setDxLevel(data.topsis.dxLevel);
              setDxDescription(data.topsis.dxDescription);
              setScoreG2(data.topsis.g2);
              setScoreG3(data.topsis.g3);
              setScoreG7(data.topsis.g7);
            }
            setCurrentView("result");
            pushView("result");
          } else {
            setIsSurveyCompleted(false);
            setCurrentView("survey");
            pushView("survey");
          }
        }
      } catch (err) {
        console.error("Lỗi tự động khôi phục session từ URL:", err);
      } finally {
        setIsLoadingSession(false);
      }
    };

    restoreSession();
  }, []);


  // Polling for advisor report when survey is completed
  useEffect(() => {
    if (!isSurveyCompleted || !session) return;
    if (advisorReport) return;

    let intervalId: NodeJS.Timeout;

    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/session/${session.id}/report`);
        const data = await res.json();
        if (data.status === "ready" && data.report) {
          setAdvisorReport(data.report.report_content);
          clearInterval(intervalId);
        }
      } catch (err) {
        console.error("Lỗi lấy báo cáo:", err);
      }
    };

    fetchReport(); // Initial call
    intervalId = setInterval(fetchReport, 5000); // Poll every 5s

    return () => clearInterval(intervalId);
  }, [isSurveyCompleted, session, advisorReport]);

  // 1b. Tự động tra cứu mã số thuế (VietQR API Proxy) với Debounce nhẹ

  useEffect(() => {
    const cleanTax = taxCode.trim().replace(/[-\s]/g, "");
    if (!cleanTax) {
      setLookupError("");
      setLookupSuccess(false);
      return;
    }
    // Nếu người dùng đang chỉnh sửa dở dang thì tạm ẩn trạng thái cũ
    if (cleanTax.length !== 10 && cleanTax.length !== 13) {
      setLookupSuccess(false);
    }

    if ((cleanTax.length === 10 || cleanTax.length === 13) && cleanTax !== lastLookedUpCode) {
      setLastLookedUpCode(cleanTax);
      const delayDebounce = setTimeout(() => {
        setIsLookupLoading(true);
        setLookupError("");
        setLookupSuccess(false);

        fetch(`/api/tax-lookup/${cleanTax}`)
          .then((res) => {
            if (!res.ok) throw new Error("Mã số thuế chưa chính xác hoặc máy chủ bận.");
            return res.json();
          })
          .then((res) => {
            if (res.code === "00" && res.data) {
              setCompanyName(res.data.name || "");
              setAddress(res.data.address || "");
              setLookupSuccess(true);
            } else {
              setLookupError(res.desc || "Kiểm tra thấy mã số thuế chưa khớp hoặc bận.");
            }
          })
          .catch((err) => {
            console.error("Lỗi tra cứu:", err);
            setLookupError("Không tự động lấy được thông tin. Anh/chị hãy điền tay bên dưới nhé!");
          })
          .finally(() => {
            setIsLookupLoading(false);
          });
      }, 650);
      return () => clearTimeout(delayDebounce);
    }
  }, [taxCode, lastLookedUpCode]);

  // 1c. Hàm tra cứu MST thủ công khi nhấn nút
  const handleManualTaxLookup = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const cleanTax = taxCode.trim().replace(/[-\s]/g, "");
    if (!cleanTax) {
      setLookupError("Vui lòng nhập mã số thuế trước khi ấn tra cứu.");
      return;
    }
    setIsLookupLoading(true);
    setLookupError("");
    setLookupSuccess(false);
    setLastLookedUpCode(cleanTax);

    fetch(`/api/tax-lookup/${cleanTax}`)
      .then((res) => {
        if (!res.ok) throw new Error("Mã số thuế chưa chính xác hoặc máy chủ bận.");
        return res.json();
      })
      .then((res) => {
        if (res.code === "00" && res.data) {
          setCompanyName(res.data.name || "");
          setAddress(res.data.address || "");
          setLookupSuccess(true);
        } else {
          setLookupError(res.desc || "Không tìm thấy thông tin doanh nghiệp khớp với MST này.");
        }
      })
      .catch((err) => {
        console.error("Lỗi tra cứu thủ công:", err);
        setLookupError("Không tự động lấy được thông tin. Anh/chị hãy điền tay nhé!");
      })
      .finally(() => {
        setIsLookupLoading(false);
      });
  };

  // 2. Fetch solutions when industry changes or session updates
  useEffect(() => {
    if (!session) return;
    fetch(`/api/solutions/${selectedIndustryId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.solutions) {
          setSolutions(data.solutions);
        }
      })
      .catch((err) => console.error("Lỗi lấy giải pháp ngành hẹp:", err));
  }, [selectedIndustryId, !!session]);

  // Cuộn tin nhắn xuống đáy khi thực sự có tin nhắn mới hoặc đang gửi chat (chỉ cuộn phần khung chat, không cuộn màn hình)
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [session?.chatHistory?.length, isSendingChat]);

  // Sinh quick replies dựa theo Tab - CHỈ khi AI chưa gợi ý (fallback)
  const suggestedByAI = useRef(false);

  useEffect(() => {
    if (!session) return;
    // Nếu AI vừa gợi ý suggested_options, không ghi đè
    if (suggestedByAI.current) return;

    if (activeTab === 1) {
      setQuickReplies(["Dưới 10 người", "10–49 người", "50–199 người", "Doanh thu dưới 2 tỷ"]);
    } else if (activeTab === 2) {
      setQuickReplies(["Có sử dụng cloud", "Mức độ tự động hóa trung bình", "Dùng Excel làm báo cáo", "Có giải pháp bảo mật"]);
    } else if (activeTab === 3) {
      setQuickReplies(["Hiểu rõ và chủ động áp dụng", "Đang triển khai kế hoạch", "Có bộ phận IT", "Có ngân sách riêng"]);
    } else if (activeTab === 4) {
      setQuickReplies(["Thiếu ngân sách trầm trọng", "Cần đào tạo kỹ năng số", "Sẵn sàng đầu tư 12 tháng tới"]);
    } else {
      // Nhóm 7
      if (solutions.length > 0) {
        setQuickReplies(solutions.slice(0, 3).map(s => `Có dùng ${s.name}`));
      } else {
        setQuickReplies(["Khảo sát hoàn tất", "Hãy tính điểm TOPSIS"]);
      }
    }
  }, [activeTab, session, solutions]);

  // Bắt đầu phiên khảo sát mới
  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxCode.trim() || !companyName.trim()) return;

    setIsLoadingSession(true);
    try {
      const selectedInd = industries.find((ind) => ind.name === mainField);
      const response = await fetch("/api/session/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tax_code: taxCode,
          company_name: companyName,
          address: address,
          main_field: mainField,
          industry_id: selectedInd ? selectedInd.id : undefined
        }),
      });
      const data = await response.json();
      if (data.session_id) {
        setSession(data.session);
        setSelectedIndustryId(data.session.industry_id || 1);
        syncAssessments(data.session);
      }
    } catch (err) {
      console.error("Lỗi khởi tạo phiên làm việc:", err);
    } finally {
      setIsLoadingSession(false);
    }
  };

  // Đồng bộ hóa session từ Backend (không tính TOPSIS real-time nữa)
  const syncAssessments = (currentSession: SurveySession) => {
    fetch(`/api/session/${currentSession.id}/response`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          if (data.session) {
            setSession(data.session);
            setSelectedIndustryId(data.session.industry_id);
            if (data.session.answers["7.1"]) {
              setSelectedSolutions(data.session.answers["7.1"]);
            } else {
              setSelectedSolutions([]);
            }
          }
        }
      })
      .catch((err) => console.error("Lỗi đồng bộ kết quả:", err));
  };

  // Lưu câu trả lời khi người dùng bấm trực tiếp trên Live Form
  const saveAnswer = async (questionId: string, value: any) => {
    if (!session) return;

    // Cập nhật State tạm thời ở Client để tối ưu trải nghiệm mượt mà
    const updatedAnswers = { ...session.answers, [questionId]: value };
    setSession({
      ...session,
      answers: updatedAnswers
    });

    try {
      const response = await fetch(`/api/session/${session.id}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question_id: questionId, value }),
      });
      const data = await response.json();
      if (data.status === "success") {
        if (data.session) {
          setSession((prev) => {
            if (!prev) return null;
            // Giữ nguyên answers mới nhất từ client để tránh race condition/flicker
            return {
              ...data.session,
              answers: { ...data.session.answers, ...prev.answers }
            };
          });
        }
      }
    } catch (err) {
      console.error("Lỗi lưu đáp án khảo sát:", err);
    }
  };

  // Lưu đổi ngành nghề động
  const handleIndustryChange = async (industryId: number) => {
    if (!session) return;
    setSelectedIndustryId(industryId);
    try {
      const response = await fetch(`/api/session/${session.id}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industry_id: industryId }),
      });
      const data = await response.json();
      if (data.status === "success") {
        setSession(data.session);
        syncAssessments(data.session);
      }
    } catch (err) {
      console.error("Lỗi cập nhật ngành hẹp:", err);
    }
  };

  // Lưu đổi Lĩnh vực hoạt động chính động từ màn hình khảo sát
  const handleSectorChange = async (sector: string) => {
    if (!session) return;

    // Tìm ngành hẹp mặc định đầu tiên thuộc Sector mới để đồng bộ nhất quán
    const defaultForSector = industries.find(ind => ind.sector === sector);
    const nextIndustryId = defaultForSector ? defaultForSector.id : 1;

    setSelectedIndustryId(nextIndustryId);
    try {
      const response = await fetch(`/api/session/${session.id}/response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          main_field: sector,
          industry_id: nextIndustryId
        }),
      });
      const data = await response.json();
      if (data.status === "success") {
        setSession(data.session);
        syncAssessments(data.session);
      }
    } catch (err) {
      console.error("Lỗi cập nhật lĩnh vực hoạt động:", err);
    }
  };

  // Check box chọn giải pháp đặc thù ngành (Nhóm 7)
  const handleSolutionToggle = (code: string) => {
    if (!session) return;
    const isChecked = selectedSolutions.includes(code);
    const newSolutions = isChecked
      ? selectedSolutions.filter(c => c !== code)
      : [...selectedSolutions, code];

    setSelectedSolutions(newSolutions);
    saveAnswer("7.1", newSolutions);
  };

  // Gửi tin nhắn chat đến AI Agentic Core (Gemini)
  const handleSendChatMessage = async (messageToSend?: string) => {
    if (!session) return;
    const text = messageToSend || chatMessage;
    if (!text.trim()) return;

    if (!messageToSend) {
      setChatMessage(""); // làm rỗng ô nhập
    }

    // Cập nhật ngay lập tức tin nhắn của người dùng lên giao diện cục bộ để tăng tốc phản hồi
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        chatHistory: [...prev.chatHistory, { role: "user", content: text }]
      };
    });

    setIsSendingChat(true);
    setQuickReplies([]); // Clear stale suggestions while waiting
    suggestedByAI.current = false; // Reset flag so tab-based fallback can kick in if needed

    try {
      const response = await fetch(`/api/session/${session.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();

      // Populate quick-reply suggestions from LangGraph BEFORE setSession
      // (setSession triggers the useEffect that would overwrite them)
      if (data.suggested_options && Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
        suggestedByAI.current = true;
        setQuickReplies(data.suggested_options);
      }

      if (data.session) {
        setSession(data.session);
        // Đồng bộ hóa chỉ số điểm số do AI vừa update thông tin qua Slot-Filling
        syncAssessments(data.session);
      }
    } catch (err) {
      console.error("Lỗi gửi chat tư vấn:", err);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Kích hoạt In ấn PDF hành chính
  const triggerPrintCertificate = () => {
    window.print();
  };

  // Reset khảo sát làm lại từ đầu
  const handleResetSession = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa phiên và thực hiện lại từ đầu?")) {
      setSession(null);
      setTaxCode("");
      setCompanyName("");
      setSelectedSolutions([]);
      setTopsisScore(0);
      setScoreG2(0);
      setScoreG3(0);
      setScoreG7(0);
      setActiveTab(1);
      setIsSurveyCompleted(false);
      setAdvisorReport(null);
      setCurrentView("survey");
      pushView("survey");
    }
  };

  // Hoàn thành khảo sát — Bước 1: Kiểm tra mâu thuẫn (Conflict Node)
  const handleCompleteSurvey = async () => {
    if (!session) return;
    if (isCompleting || isCheckingConflicts) return;

    setIsCheckingConflicts(true);
    try {
      // Bước 1: Kiểm tra mâu thuẫn trước khi hoàn thành
      const checkRes = await fetch(`/api/session/${session.id}/check-conflicts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: session.answers }),
      });
      const checkData = await checkRes.json();

      if (!checkRes.ok) {
        // Nếu endpoint lỗi, bỏ qua kiểm tra và hoàn thành bình thường
        console.warn("[CHECK-CONFLICTS] Lỗi endpoint, bỏ qua kiểm tra:", checkData);
        await doCompleteSurvey();
        return;
      }

      if (checkData.has_conflicts) {
        // Có mâu thuẫn — hiển thị Conflict Panel, ở lại trang khảo sát
        setConflictResult(checkData.conflicts || []);
        setShowConflictPanel(true);
      } else {
        // Không có mâu thuẫn — hoàn thành bình thường
        await doCompleteSurvey();
      }
    } catch (err) {
      console.error("Lỗi kiểm tra mâu thuẫn:", err);
      // Nếu lỗi mạng, vẫn tiếp tục hoàn thành
      await doCompleteSurvey();
    } finally {
      setIsCheckingConflicts(false);
    }
  };

  // Hàm hoàn thành khảo sát thực sự (sau khi đã kiểm tra hoặc bỏ qua mâu thuẫn)
  const doCompleteSurvey = async () => {
    if (!session) return;
    setIsCompleting(true);
    try {
      const response = await fetch(`/api/session/${session.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: session.answers }),
      });
      const data = await response.json();

      if (data.status === "completed" && data.topsis) {
        setTopsisScore(data.topsis.final_score_100);
        setDxLevel(data.topsis.dx_level);
        setDxDescription(data.topsis.level_description);
        setScoreG2(data.g2 || 0);
        setScoreG3(data.g3 || 0);
        setScoreG7(data.g7 || 0);
        setIsSurveyCompleted(true);
        setShowConflictPanel(false);
        setConflictResult([]);
        // Tự động chuyển sang trang kết quả
        setCurrentView("result");
        pushView("result");
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (data.session) {
          const updatedSession = { ...data.session, status: "completed" as const };
          // Thêm tin nhắn chuyển tiếp sang chế độ tư vấn
          const transitionMsg = `🎉 Khảo sát đã hoàn tất! Điểm CĐS của doanh nghiệp: **${data.topsis.final_score_100}/100** — **${data.topsis.rank_name}**\n\nBây giờ tôi chuyển sang vai trò Trợ lý Tư vấn Chuyển đổi số. Hãy hỏi tôi bất cứ điều gì về:\n• 📊 Kết quả phân tích báo cáo\n• 🗺️ Lộ trình và chiến lược CĐS\n• 💡 Giải pháp công nghệ phù hợp\n• 📜 Tra cứu văn bản pháp lý`;
          updatedSession.chatHistory = [
            ...updatedSession.chatHistory,
            { role: "assistant", content: transitionMsg }
          ];
          setSession(updatedSession);
        }
      } else if (data.error) {
        alert(`Lỗi: ${data.error}`);
      }
    } catch (err) {
      console.error("Lỗi hoàn thành khảo sát:", err);
      alert("Đã xảy ra lỗi khi tính điểm. Vui lòng thử lại.");
    } finally {
      setIsCompleting(false);
    }
  };

  // Xử lý khi người dùng bấm "Bỏ qua và Hoàn thành" trong Conflict Panel
  const handleForceComplete = async () => {
    setShowConflictPanel(false);
    await doCompleteSurvey();
  };

  // Xử lý khi người dùng bấm "Xử lý Mâu thuẫn" — đóng panel, ở lại khảo sát
  const handleDismissConflictPanel = () => {
    setShowConflictPanel(false);
    // Không reset conflictResult — để badge nhắc nhở user còn mâu thuẫn
  };

  // ==========================================
  // RENDER SVG RADAR CHART (CHẤT LƯỢNG CAO, TỰ TÁCH NHÃN)
  // TRÁNH TRIỆT ĐỂ LỖI KHI DÙNG THƯ VIỆN BÊN NGOÀI
  // ==========================================
  const renderRadarChart = () => {
    const width = 360;
    const height = 300;
    const cx = width / 2;
    const cy = height / 2;
    const rMax = 90; // Bán kính tối đa ứng với 100% điểm số (1.0 cho tất cả trục)

    // Trục 1: Nhận thức chiến lược G3 (Thang 0-1.0)
    // Trục 2: Mức độ thâm nhập G2 (Thang 0-1.0)
    // Trục 3: Ứng dụng đặc thù G7 (Thang 0-1.0)
    const pointsConfig = [
      { label: "Nhận thức Chiến lược", value: scoreG3, max: 1.0, angle: -Math.PI / 2 },
      { label: "Thâm nhập Công nghệ", value: scoreG2, max: 1.0, angle: Math.PI / 6 },
      { label: "Giải pháp đã triển khai", value: scoreG7, max: 1.0, angle: (5 * Math.PI) / 6 }
    ];

    // Vẽ đa giác nền (Lưới mốc 25%, 50%, 75%, 100%)
    const gridLevels = [0.25, 0.5, 0.75, 1.0];
    const gridPolygons = gridLevels.map((lvl) => {
      const r = rMax * lvl;
      return pointsConfig.map((p) => {
        const x = cx + r * Math.cos(p.angle);
        const y = cy + r * Math.sin(p.angle);
        return `${x},${y}`;
      }).join(" ");
    });

    // Tính toán tọa độ của điểm số doanh nghiệp thực tế đạt được
    const companyPoints = pointsConfig.map((p) => {
      const normalizedRatio = Math.min(1.0, p.value / p.max);
      const r = rMax * normalizedRatio;
      const x = cx + r * Math.cos(p.angle);
      const y = cy + r * Math.sin(p.angle);
      return { x, y, label: `${p.label} (${Math.round(normalizedRatio * 100)}%)` };
    });

    const companyPolyString = companyPoints.map(p => `${p.x},${p.y}`).join(" ");

    // Hàm tách nhãn nếu dài quá 16 ký tự để tránh nứt vỡ giao diện vẽ
    const renderWrappedLabels = (label: string, angle: number) => {
      const words = label.split(" ");
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(" ");
      const line2 = words.slice(mid).join(" ");

      // Xác định độ dạt tọa độ nhãn theo góc hướng tâm
      const labelRadius = rMax + 24;
      const x = cx + labelRadius * Math.cos(angle);
      const y = cy + labelRadius * Math.sin(angle);

      // Căn chỉnh văn bản tùy theo góc
      let textAnchor = "middle";
      if (Math.cos(angle) > 0.1) textAnchor = "start";
      if (Math.cos(angle) < -0.1) textAnchor = "end";

      return (
        <text x={x} y={y} fontSize="11" fill="currentColor" className="text-slate-600 dark:text-slate-300 font-medium" textAnchor={textAnchor}>
          <tspan x={x} dy="-2">{line1}</tspan>
          <tspan x={x} dy="13">{line2}</tspan>
        </text>
      );
    };

    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto overflow-visible select-none">
        {/* Vòng lưới đa giác */}
        {gridPolygons.map((poly, idx) => (
          <polygon
            key={idx}
            points={poly}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="1"
          />
        ))}

        {/* Các nhãn chỉ số phần trăm mốc ở mốc lưới */}
        {gridLevels.map((lvl, idx) => (
          <text
            key={idx}
            x={cx + 6}
            y={cy - rMax * lvl + 10}
            fontSize="8"
            fill="currentColor"
            className="text-slate-400 dark:text-slate-500 font-mono"
          >
            {lvl * 100}%
          </text>
        ))}

        {/* Trục nối tâm */}
        {pointsConfig.map((p, idx) => {
          const x = cx + rMax * Math.cos(p.angle);
          const y = cy + rMax * Math.sin(p.angle);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-700"
              strokeWidth="1.2"
              strokeDasharray="2,2"
            />
          );
        })}

        {/* Ma trận điểm đỉnh và mạng nhện doanh nghiệp thực tế */}
        <polygon
          points={companyPolyString}
          fill="rgba(37, 99, 235, 0.16)"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Điểm nút tròn tại các đỉnh thực tế */}
        {companyPoints.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="5" fill="#2563eb" stroke={theme === 'dark' ? '#0f172a' : '#ffffff'} strokeWidth="1.5" className="cursor-pointer" />
            <circle cx={p.x} cy={p.y} r="10" fill="rgba(37, 99, 235, 0.2)" className="animate-ping" style={{ animationDuration: '3s' }} />
          </g>
        ))}

        {/* Tách và render nhãn thông minh tránh tràn chữ */}
        {pointsConfig.map((p, idx) => (
          <g key={idx}>
            {renderWrappedLabels(p.label, p.angle)}
          </g>
        ))}
      </svg>
    );
  };

  // ==========================================
  // RENDER SƠ ĐỒ CÂY CÔNG NGHỆ QUAN HỆ PHỤ THUỘC (TECHNOLOGY DEPENDENCY TREE)
  // CHỈ THỊ CHƯƠNG 5 CỦA SRS
  // ==========================================
  const renderTechDependencyTree = () => {
    if (solutions.length === 0) {
      return (
        <div className="p-6 text-center text-slate-400 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-sm">
          Vui lòng chọn ngành nghề hẹp ở dưới để xem Sơ đồ cây quan hệ phụ thuộc công nghệ.
        </div>
      );
    }

    const independentSolutions = solutions.filter(s => !s.depends_on_code);

    const renderSolutionNode = (node: Solution, parentNode: Solution | null, depth: number) => {
      const isEquipped = selectedSolutions.includes(node.code);
      const isParentEquipped = parentNode ? selectedSolutions.includes(parentNode.code) : true;
      const isDependencySatisfied = isParentEquipped;
      const children = solutions.filter(s => s.depends_on_code === node.code);

      if (depth === 1) {
        // Root Node / Platform Level
        return (
          <div id={`parent-block-${node.code}`} key={node.code} className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            {/* Parent Node */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-10 rounded-l ${isEquipped ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`}></div>
                <div>
                  <span className="block font-mono text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest">Nền tảng chính</span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{node.name}</span>
                </div>
              </div>
              <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${isEquipped ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450" : "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-400"
                }`}>
                {isEquipped ? "Đã trang bị" : "Chưa trang bị"}
              </span>
            </div>

            {/* Children Nodes (Các giải pháp phụ thuộc) */}
            {children.length > 0 && (
              <div className="mt-3 pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-3">
                {children.map((child) => renderSolutionNode(child, node, depth + 1))}
              </div>
            )}
          </div>
        );
      } else {
        // Depth > 1: Sub Nodes
        return (
          <div id={`child-block-${node.code}`} key={node.code} className="bg-slate-50/50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            {/* Đường kết nối hiển thị trạng thái */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {isEquipped ? (
                  isDependencySatisfied ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow shadow-emerald-500"></span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                  )
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                )}
                <span className="font-medium text-slate-700 dark:text-slate-200">{node.name}</span>
              </div>

              <span className="text-[10px] text-slate-400 dark:text-slate-550 font-mono">
                (Phụ thuộc vào: {parentNode?.name})
              </span>
            </div>

            {/* Cảnh báo thiếu hụt nền tảng */}
            {isEquipped && !isDependencySatisfied && parentNode && (
              <div className="text-[10px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-2 rounded border border-red-100 dark:border-red-900/50 flex items-start gap-1.5 animate-bounce">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Cảnh báo đầu tư:</strong> Bạn khai báo đã dùng giải pháp này nhưng chưa kích hoạt giải pháp nền tảng: <strong>{parentNode.name}</strong>. Hệ thống tự động phạt trừ hệ số về 0.5 điểm khi tính mốc TOPSIS!
                </span>
              </div>
            )}

            {isEquipped && isDependencySatisfied && (
              <div className="text-[10px] text-emerald-600 dark:text-emerald-450 bg-emerald-50/50 dark:bg-emerald-950/35 p-1.5 rounded flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                Liên kết hoàn chỉnh. Cộng trọn vẹn 1.0 điểm.
              </div>
            )}

            {/* Children of Sub Node */}
            {children.length > 0 && (
              <div className="mt-2.5 pl-4 border-l-2 border-indigo-200 dark:border-indigo-900/40 space-y-2.5">
                {children.map((child) => renderSolutionNode(child, node, depth + 1))}
              </div>
            )}
          </div>
        );
      }
    };

    return (
      <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <h4 className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
          <Network className="w-4 h-4 text-indigo-500" />
          Sơ đồ cây công nghệ liên kết phụ thuộc ({industries.find(i => i.id === selectedIndustryId)?.name})
        </h4>

        {/* Quy ước ghi chú sơ đồ */}
        <div className="flex flex-wrap gap-4 items-center mb-6 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-emerald-500 rounded-sm inline-block"></span>
            Đã trang bị
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-slate-200 dark:bg-slate-700 rounded-sm inline-block"></span>
            Chưa trang bị
          </span>
          <span className="flex items-center gap-1">
            <span className="border-t border-indigo-500 w-6 inline-block"></span>
            Liên kết phụ thuộc đạt
          </span>
          <span className="flex items-center gap-1">
            <span className="border-t border-dashed border-red-500 w-6 inline-block"></span>
            Thiếu hụt nền tảng (Cần đầu tư)
          </span>
        </div>

        {/* Thiết kế các Node Tree trực quan */}
        <div className="space-y-6">
          {independentSolutions.map((parent) => renderSolutionNode(parent, null, 1))}
        </div>
      </div>
    );
  };


  // ==========================================
  // VIEW CHÍNH 1: MÀN HÌNH CHÀO MỪNG / ĐĂNG NHẬP DOANH NGHIỆP
  // ==========================================
  if (!session) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
        <div className="max-w-xl mx-auto w-full bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl dark:shadow-none shadow-slate-100/50 my-auto relative transition-colors duration-200">

          {/* Nút chuyển đổi Giao diện Sáng/Tối */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            type="button"
            className="absolute top-5 right-5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-all border border-slate-200/50 dark:border-slate-700 shrink-0 cursor-pointer"
            title={theme === "light" ? "Chuyển sang Giao diện Tối" : "Chuyển sang Giao diện Sáng"}
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4 text-indigo-600" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 animate-pulse" />
            )}
          </button>

          {/* Logo đại diện */}
          <div className="mx-auto w-16 h-16 bg-blue-600/10 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6">
            <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>

          <div className="text-center mb-8">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/40 px-3 py-1 rounded-full uppercase tracking-wider">
              Quyết định số 1567/QĐ-BKHCN
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
              Tự Đánh Giá Chuyển Đổi Số SME
            </h2>
            <p className="mt-2 text-sm text-slate-400 dark:text-slate-400">
              Nền tảng tích hợp Trợ lý hội thoại thông minh Agentic AI tư vấn chuyên sâu và tính điểm bằng phương pháp đánh giá đa tiêu chí TOPSIS.
            </p>
          </div>

          {/* Form đăng ký phiên */}
          <form onSubmit={handleStartSession} className="space-y-5">
            {/* 1. Mã số thuế */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="tax-code" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                  Mã số thuế doanh nghiệp
                </label>
                {isLookupLoading && (
                  <span className="flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 animate-pulse font-medium">
                    <Loader2 className="w-3 h-3 animate-spin" /> Đang tra cứu...
                  </span>
                )}
                {lookupSuccess && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    ✓ Hoàn tất tìm kiếm
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  id="tax-code"
                  type="text"
                  required
                  value={taxCode}
                  onChange={(e) => setTaxCode(e.target.value)}
                  placeholder="Nhập MST (10 chữ số)"
                  className={`block flex-1 min-w-0 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:bg-white dark:focus:bg-slate-800 transition ${lookupSuccess
                    ? "border-emerald-500 dark:border-emerald-500/85 bg-emerald-50/5"
                    : lookupError
                      ? "border-amber-400 dark:border-amber-500"
                      : "border-slate-200 dark:border-slate-700 focus:border-blue-600"
                    }`}
                />

                <button
                  type="button"
                  onClick={handleManualTaxLookup}
                  disabled={isLookupLoading || !taxCode.slice().trim()}
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {isLookupLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  Tra cứu
                </button>
              </div>

              {lookupError && (
                <p className="mt-1 text-[10.5px] text-amber-600 dark:text-amber-400 leading-relaxed">
                  ⚠️ {lookupError}
                </p>
              )}
            </div>

            {/* 2. Tên doanh nghiệp */}
            <div>
              <label htmlFor="company-name" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                Tên đầy đủ Doanh nghiệp
              </label>
              <input
                id="company-name"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ví dụ: Công ty TNHH ABC"
                className="block w-full px-4 py-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 transition"
              />
            </div>

            {/* 3. Địa chỉ */}
            <div>
              <label htmlFor="company-address" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                Địa chỉ đăng ký doanh nghiệp
              </label>
              <input
                id="company-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ví dụ: Số 102, Đường Nguyễn Văn A, Phường B, TP. Cần Thơ"
                className="block w-full px-4 py-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 transition"
              />
            </div>

            {/* 4. Ngành nghề (Lĩnh vực hoạt động chính) */}
            <div>
              <label htmlFor="main-field" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                Ngành nghề hoạt động chính
              </label>
              <select
                id="main-field"
                required
                value={mainField}
                onChange={(e) => setMainField(e.target.value)}
                className="block w-full px-4 py-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-800 transition cursor-pointer"
              >
                {industries.length > 0 ? (
                  industries.map((ind) => (
                    <option key={ind.id} value={ind.name}>
                      {ind.name} ({ind.sector})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Bán lẻ">Bán lẻ (Thương mại & Bán lẻ)</option>
                    <option value="Sắt thép">Sắt thép (Sản xuất & Công nghiệp)</option>
                    <option value="Du lịch, lữ hành">Du lịch, lữ hành (Dịch vụ)</option>
                    <option value="Ô tô – Xe máy">Ô tô – Xe máy (Thương mại & Bán lẻ)</option>
                    <option value="Sức khỏe, sắc đẹp">Sức khỏe, sắc đẹp (Dịch vụ)</option>
                    <option value="Môi trường">Môi trường (Xây dựng & Môi trường)</option>
                    <option value="Vận tải hành khách">Vận tải hành khách (Dịch vụ)</option>
                    <option value="Giáo dục đào tạo">Giáo dục đào tạo (Dịch vụ)</option>
                    <option value="Bất động sản">Bất động sản (Dịch vụ)</option>
                    <option value="Lưu trú, khách sạn">Lưu trú, khách sạn (Dịch vụ)</option>
                    <option value="Dược phẩm">Dược phẩm (Dịch vụ)</option>
                    <option value="Dịch vụ kế toán">Dịch vụ kế toán (Dịch vụ)</option>
                    <option value="Ăn uống, nhà hàng (FnB)">Ăn uống, nhà hàng (FnB) (Dịch vụ)</option>
                    <option value="Cao su">Cao su (Sản xuất & Công nghiệp)</option>
                    <option value="Logistics">Logistics (Dịch vụ)</option>
                    <option value="Nông nghiệp">Nông nghiệp (Nông - Lâm - Thủy sản)</option>
                    <option value="Nhựa">Nhựa (Sản xuất & Công nghiệp)</option>
                    <option value="May mặc">May mặc (Sản xuất & Công nghiệp)</option>
                    <option value="Gas - Xăng dầu">Gas - Xăng dầu (Thương mại & Bán lẻ)</option>
                    <option value="Thiết bị y tế">Thiết bị y tế (Dịch vụ)</option>
                    <option value="Khoáng sản">Khoáng sản (Sản xuất & Công nghiệp)</option>
                    <option value="Thủy sản">Thủy sản (Nông - Lâm - Thủy sản)</option>
                    <option value="Bao bì">Bao bì (Sản xuất & Công nghiệp)</option>
                    <option value="Giấy">Giấy (Sản xuất & Công nghiệp)</option>
                    <option value="Xây dựng">Xây dựng (Xây dựng & Môi trường)</option>
                  </>
                )}
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoadingSession}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition cursor-pointer disabled:opacity-50"
            >
              {isLoadingSession ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Đang thiết lập phiên phỏng vấn...
                </>
              ) : (
                <>
                  Bắt đầu Khảo sát tư vấn
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Hoặc Khôi phục phiên làm việc có sẵn */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
              Khôi phục phiên làm việc (Kiểm thử)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                id="debug-session-id"
                placeholder="Nhập Session ID / Survey ID cũ (UUID)..."
                className="flex-1 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
              />
              <button
                type="button"
                onClick={async () => {
                  const inputEl = document.getElementById("debug-session-id") as HTMLInputElement;
                  const val = inputEl?.value.trim();
                  if (!val) return;
                  setIsLoadingSession(true);
                  try {
                    const res = await fetch(`/api/session/${val}`);
                    if (!res.ok) throw new Error("Không tìm thấy session.");
                    const data = await res.json();
                    if (data.session) {
                      setSession(data.session);
                      setSelectedIndustryId(data.session.industry_id || 1);
                      if (data.session.answers["7.1"]) {
                        setSelectedSolutions(data.session.answers["7.1"]);
                      } else {
                        setSelectedSolutions([]);
                      }
                      if (data.session.status === "completed") {
                        setIsSurveyCompleted(true);
                        if (data.topsis) {
                          setTopsisScore(data.topsis.topsisScore);
                          setDxLevel(data.topsis.dxLevel);
                          setDxDescription(data.topsis.dxDescription);
                          setScoreG2(data.topsis.g2);
                          setScoreG3(data.topsis.g3);
                          setScoreG7(data.topsis.g7);
                        }
                        setCurrentView("result");
                        pushView("result");
                      } else {
                        setIsSurveyCompleted(false);
                        setCurrentView("survey");
                        pushView("survey");
                      }
                    } else {
                      alert("Không tìm thấy session hoặc session không hợp lệ.");
                    }
                  } catch (err: any) {
                    alert(`Lỗi khôi phục session: ${err.message}`);
                  } finally {
                    setIsLoadingSession(false);
                  }
                }}
                disabled={isLoadingSession}
                className="px-4 py-2.5 bg-slate-800 dark:bg-slate-750 hover:bg-slate-900 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                Khôi phục
              </button>
            </div>

            {completedSessions.length > 0 && (
              <div className="mt-4">
                <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Danh sách session hoàn thành cũ (Kiểm thử):
                </span>
                <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-none border border-slate-100 dark:border-slate-800 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-950/20">
                  {completedSessions.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => {
                        const inputEl = document.getElementById("debug-session-id") as HTMLInputElement;
                        if (inputEl) inputEl.value = s.id;
                      }}
                      className="text-[10.5px] p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex justify-between items-center transition border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                      title="Click để chọn Session ID"
                    >
                      <div className="truncate pr-4 flex-1">
                        <strong className="text-slate-700 dark:text-slate-300 block truncate">{s.enterprise_name}</strong>
                        <span className="font-mono text-slate-400 block text-[9.5px] truncate mt-0.5">{s.id}</span>
                      </div>
                      <span className="shrink-0 font-mono font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 px-1.5 py-0.5 rounded text-[9.5px]">
                        {s.topsis_score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pháp lý Quy chuẩn */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Hệ thống bám sát Khung tiêu chí Phụ lục I & Phụ lục III ban hành kèm theo Quyết định số 1567/QĐ-BKHCN của Bộ Khoa học và Công nghệ.
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 dark:text-slate-500 max-w-xl mx-auto mt-4">
          Ứng dụng thiết kế với mô hình Dual-UI mang lại trải nghiệm khảo sát hiện đại nhất.
        </div>
      </div>
    );
  }

  // HÀM TÍNH TOÁN TIẾN TRÌNH HOÀN THÀNH KHẢO SÁT CHUNG
  const getSurveyCompletion = () => {
    if (!session) {
      return {
        completedTabsCount: 0,
        totalTabs: 6,
        percent: 0,
        tabStatuses: {} as Record<number, { isCompleted: boolean; answeredCount: number; totalCount: number }>
      };
    }

    const tabDefinitions = [
      { id: 1, questions: ["1.1", "1.2"] },
      { id: 2, questions: ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
      { id: 3, questions: ["3.1", "3.2", "3.3", "3.4"] },
      { id: 4, questions: ["4.1", "4.2", "4.3", "4.4"] },
      { id: 5, questions: ["5.1", "5.2", "5.3"] },
    ];

    let completedTabsCount = 0;
    const tabStatuses: Record<number, { isCompleted: boolean; answeredCount: number; totalCount: number }> = {};

    // Duyệt qua các nhóm câu hỏi 1 -> 5
    tabDefinitions.forEach((tab) => {
      let answeredCount = 0;
      tab.questions.forEach((qId) => {
        const ans = session.answers ? session.answers[qId] : undefined;
        if (ans !== undefined && ans !== null && ans !== "") {
          if (Array.isArray(ans)) {
            if (ans.length > 0) answeredCount++;
          } else {
            answeredCount++;
          }
        }
      });
      const isCompleted = answeredCount === tab.questions.length;
      if (isCompleted) {
        completedTabsCount++;
      }
      tabStatuses[tab.id] = { isCompleted, answeredCount, totalCount: tab.questions.length };
    });

    // Duyệt qua Mục 7
    const hasSolutions = selectedSolutions && selectedSolutions.length > 0;
    const isRetailOnly = selectedIndustryId === 1;
    const hasProfession = isRetailOnly ? true : (session.answers && session.answers["7.1_profession"] !== undefined ? String(session.answers["7.1_profession"]).trim() !== "" : true);
    const isTab7Completed = hasSolutions && hasProfession;

    if (isTab7Completed) {
      completedTabsCount++;
    }

    tabStatuses[7] = {
      isCompleted: isTab7Completed,
      answeredCount: (hasSolutions ? 1 : 0) + (isRetailOnly ? 0 : (hasProfession ? 1 : 0)),
      totalCount: isRetailOnly ? 1 : 2
    };

    const totalTabs = 6;
    const percent = Math.round((completedTabsCount / totalTabs) * 100);

    return { completedTabsCount, totalTabs, percent, tabStatuses };
  };

  const completionInfo = getSurveyCompletion();

  // ==========================================
  // VIEW CHÍNH 2: GIAO DIỆN CHÍNH DUAL-UI (ĐẦY ĐỦ TÍNH NĂNG)
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-200">

      {/* HEADER ĐIỀU HƯỚNG */}
      <header className="no-print bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-4 px-6 sticky top-0 z-50 shadow-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-600/25">
              DX
            </div>
            <div>
              <h1 className="text-md font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                Hệ thống Tự Đánh giá SME-DX
                <span className="text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-800">
                  Active Realtime
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-400">
                Doanh nghiệp: <strong className="text-slate-600 dark:text-slate-200">{session.enterprise_name}</strong> | MST: <strong className="font-mono text-slate-600 dark:text-slate-300">{session.tax_id}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Nút chuyển đổi Giao diện Sáng/Tối */}
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition rounded-xl text-xs font-semibold cursor-pointer border border-slate-200 dark:border-slate-700 shrink-0"
              title={theme === "light" ? "Chuyển sang Giao diện Tối" : "Chuyển sang Giao diện Sáng"}
            >
              {theme === "light" ? (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span>Giao diện Tối</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>Giao diện Sáng</span>
                </>
              )}
            </button>

            {/* Nút Tải Certificate PDF — CHỈ hiện ở trang /result */}
            {currentView === "result" && isSurveyCompleted && (
              <button
                onClick={triggerPrintCertificate}
                className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition rounded-xl text-xs font-semibold cursor-pointer border border-indigo-200 dark:border-indigo-800/60"
              >
                <Printer className="w-4 h-4" />
                Tải Certificate PDF
              </button>
            )}
            <button
              onClick={handleResetSession}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition rounded-xl text-xs font-semibold cursor-pointer border border-rose-200 dark:border-rose-800/60"
            >
              <RefreshCw className="w-4 h-4" />
              Làm lại Khảo sát
            </button>
          </div>

        </div>
      </header>

      {/* THANH TIẾN TRÌNH KHẢO SÁT CHUNG — Chỉ hiện ở view survey */}
      {currentView === "survey" && (
        <div className="no-print max-w-7xl mx-auto w-full px-4 md:px-6 pt-6 -mb-2">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm transition-colors duration-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

              {/* Phía bên trái: Tỷ lệ hoàn thành */}
              <div className="flex-1 min-w-[280px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    Mức độ hoàn tất biểu mẫu khảo sát
                  </span>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono">
                    {completionInfo.percent}% ({completionInfo.completedTabsCount}/6 mục)
                  </span>
                </div>

                {/* Thanh tiến trình CSS */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden shadow-inner relative">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${completionInfo.percent}%` }}
                  />
                </div>
              </div>

              {/* Phía bên phải: Indicators / Phím tắt nhảy nhanh đến tab */}
              <div className="flex items-center gap-2 flex-wrap md:justify-end">
                {[1, 2, 3, 4, 5, 7].map((tabId) => {
                  const status = completionInfo.tabStatuses[tabId];
                  const isActive = activeTab === tabId;

                  let tabColorClass = "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-800 dark:hover:bg-slate-700";
                  let statusLabel = "Chưa điền";
                  let badgeDot = <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>;

                  if (status?.isCompleted) {
                    tabColorClass = isActive
                      ? "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500 shadow"
                      : "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100/50 dark:hover:bg-emerald-950/40";
                    statusLabel = "Đã điền xong";
                    badgeDot = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />;
                  } else if (status && status.answeredCount > 0) {
                    tabColorClass = isActive
                      ? "bg-amber-500 text-white border-amber-500 shadow"
                      : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/40 hover:bg-amber-100/50 dark:hover:bg-amber-950/30";
                    statusLabel = `Đóng góp (${status.answeredCount}/${status.totalCount})`;
                    badgeDot = <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>;
                  } else if (isActive) {
                    tabColorClass = "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500 shadow";
                  }

                  return (
                    <button
                      key={tabId}
                      onClick={() => setActiveTab(tabId)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${tabColorClass}`}
                      title={`Mục ${tabId}: ${statusLabel}`}
                    >
                      {badgeDot}
                      <span>Mục {tabId}</span>
                    </button>
                  );
                })}
              </div>

              {/* Nút Hoàn thành khảo sát. Khi tiến độ là 100% thì sẽ xuất hiện nút này. */}
              {completionInfo.percent >= 83 && !isSurveyCompleted && (
                <div className="flex items-center gap-2">
                  {/* Badge cảnh báo mâu thuẫn (hiện khi đã phát hiện nhưng chưa xử lý) */}
                  {conflictResult.length > 0 && !showConflictPanel && (
                    <button
                      onClick={() => setShowConflictPanel(true)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition rounded-xl text-xs font-semibold cursor-pointer border border-amber-300 dark:border-amber-700/60"
                      title="Xem danh sách mâu thuẫn"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      {conflictResult.filter(c => c.severity === "hard").length} mâu thuẫn
                    </button>
                  )}
                  <button
                    className="bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500 shadow-lg shadow-emerald-600/25 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleCompleteSurvey}
                    disabled={isCompleting || isCheckingConflicts}
                  >
                    {isCheckingConflicts ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Đang kiểm tra...
                      </>
                    ) : isCompleting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Đang tính điểm...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Hoàn thành khảo sát
                      </>
                    )}
                  </button>
                </div>
              )}

              {isSurveyCompleted && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Đã hoàn thành</span>
                  </div>
                  <button
                    onClick={handleNavigateToResult}
                    className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition rounded-xl text-xs font-semibold cursor-pointer border border-blue-200 dark:border-blue-800/60"
                  >
                    <Award className="w-4 h-4" />
                    Xem kết quả
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}


      {/* MAIN CONTAINER: DUAL-UI GRID CHIA ĐÔI */}
      <main className="no-print flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* CỘT TRÁI (LUỒNG CHAT CHUYÊN GIA VỚI AGENTIC AI) — STICKY */}
        <section className="lg:col-span-5 chat-sticky flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 justify-between transition-colors duration-200">

          {/* Header thanh Chat */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">Trợ Lý Ảo Chuyên Gia SME-DX</h3>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Bản quyền tư vấn Bộ KH&CN</p>
              </div>
            </div>

            <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded">
              LẬP LỊCH 7 NHÓM
            </span>
          </div>

          {/* Khung chứa các tin nhắn lịch sử */}
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto scrollbar-none my-4 pr-0 space-y-4 min-h-[200px]">
            <AnimatePresence initial={false}>
              {session.chatHistory.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={`flex gap-2.5 items-end ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >

                  {item.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}

                  <div className={`max-w-[85%] text-xs p-3.5 rounded-2xl ${item.role === 'user'
                    ? 'chat-bubble-user font-medium'
                    : 'chat-bubble-agent text-slate-700 dark:text-slate-200 leading-relaxed border border-slate-200 dark:border-slate-800 shadow-xs'
                    }`}>
                    {item.role === 'assistant' ? parseAgentMessage(item.content) : item.content}
                  </div>

                  {item.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                    </div>
                  )}

                </motion.div>
              ))}

              {isSendingChat && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-2.5 justify-start items-end"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="chat-bubble-agent px-4 py-3.5 rounded-2xl flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 shadow-xs">
                    <motion.span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-400 inline-block"
                      animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-400 inline-block"
                      animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.18 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-400 inline-block"
                      animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.36 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Replies Suggester */}
          {quickReplies.length > 0 && (
            <div className="pb-3 flex flex-wrap gap-2 items-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-slate-300 dark:text-slate-600" /> Trả lời nhanh:
              </span>
              {quickReplies.map((replyText, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChatMessage(replyText)}
                  className="bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition text-[11px] font-medium px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-800 cursor-pointer"
                >
                  {replyText}
                </button>
              ))}
            </div>
          )}

          {/* TextBox gửi tin nhắn */}
          <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSendChatMessage(); }}
              placeholder={isSurveyCompleted ? "Hỏi tư vấn chuyển đổi số, tra cứu pháp lý..." : "Nhập câu trả lời tự nhiên của bạn..."}
              className="flex-1 bg-slate-50 dark:bg-slate-800 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-600/30 dark:focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:placeholder-slate-300 dark:focus:placeholder-slate-600 transition"
            />
            <button
              onClick={() => handleSendChatMessage()}
              disabled={isSendingChat || !chatMessage.trim()}
              className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-xl hover:bg-blue-700 transition cursor-pointer disabled:opacity-40 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </section>


        {/* CỘT PHẢI (LIVE DYNAMIC FORM KHẢO SÁT & DASHBOARD ĐIỂM SỐ TOPSIS) */}
        <section className="lg:col-span-7 flex flex-col gap-6">

          <AnimatePresence mode="wait">
            {/* ============ VIEW: SURVEY ============ */}
            {currentView === "survey" && (
              <motion.div
                key="view-survey"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col gap-6"
              >
                {/* PHẦN 1: BIỂU MẪU ĐỘNG LIVE FORM & SƠ ĐỒ CÂY PHỤ THUỘC */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 transition-colors duration-200">

                  {/* Nội dung biểu mẫu các mục */}
                  <div className="space-y-6">

                    {activeTab !== 7 && (
                      <>
                        {QUESTION_GROUPS.filter(g => g.id === activeTab).map((group) => (
                          <div key={group.id} className="space-y-6">

                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80">
                              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{group.title}</h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{group.description}</p>
                            </div>

                            {group.questions.map((q: Question) => {
                              const isMulti = q.type === "multi";
                              const answer = session.answers[q.id];

                              return (
                                <div key={q.id} className="space-y-2">
                                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                                    <span>{q.label}</span>
                                    <button
                                      type="button"
                                      onClick={() => setChatMessage(`Giải thích cho tôi: ${q.label}`)}
                                      className="inline-flex items-center justify-center p-0.5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                                      title="Yêu cầu AI giải thích câu hỏi này"
                                    >
                                      <HelpCircle className="w-3.5 h-3.5" />
                                    </button>
                                  </label>

                                  {/* Render câu hỏi chọn 1 (Select) */}
                                  {!isMulti ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {q.options.map((opt) => {
                                        const isSelected = answer === opt;
                                        return (
                                          <button
                                            key={opt}
                                            onClick={() => !isSurveyCompleted && saveAnswer(q.id, opt)}
                                            disabled={isSurveyCompleted}
                                            className={`text-left p-3 text-xs font-medium rounded-xl border transition ${isSurveyCompleted
                                              ? "cursor-not-allowed opacity-80"
                                              : "cursor-pointer"
                                              } ${isSelected
                                                ? "bg-blue-50/50 dark:bg-blue-950/40 border-blue-500 dark:border-blue-400 text-blue-700 dark:text-blue-300 font-semibold shadow-sm"
                                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                                              }`}
                                          >
                                            {opt}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    // Render câu hỏi chọn nhiều (Multi)
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {q.options.map((opt) => {
                                        const currentArr = Array.isArray(answer) ? answer : (answer ? [String(answer)] : []);
                                        const isChecked = currentArr.includes(opt);

                                        const handleMultiToggle = () => {
                                          if (isSurveyCompleted) return;
                                          let nextArr: string[];
                                          if (isChecked) {
                                            nextArr = currentArr.filter(item => item !== opt);
                                          } else {
                                            if (isExclusiveNoneOption(q.id, opt)) {
                                              // Khi chọn "Không" thì bỏ chọn các lựa chọn còn lại
                                              nextArr = [opt];
                                            } else {
                                              // Khi chọn một lựa chọn khác thì bỏ chọn "Không" (nếu có)
                                              nextArr = [...currentArr.filter(item => !isExclusiveNoneOption(q.id, item)), opt];
                                            }
                                          }
                                          saveAnswer(q.id, nextArr);
                                        };

                                        return (
                                          <button
                                            key={opt}
                                            onClick={handleMultiToggle}
                                            disabled={isSurveyCompleted}
                                            className={`text-left p-3 text-xs font-medium rounded-xl border transition ${isSurveyCompleted
                                              ? "cursor-not-allowed opacity-80"
                                              : "cursor-pointer"
                                              } ${isChecked
                                                ? "bg-indigo-50/40 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300 font-semibold shadow-sm"
                                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                                              }`}
                                          >
                                            <input
                                              type="checkbox"
                                              checked={isChecked}
                                              readOnly
                                              disabled={isSurveyCompleted}
                                              className="mr-2 accent-indigo-600 dark:accent-indigo-500 inline-block align-middle disabled:opacity-50"
                                            />
                                            <span className="align-middle inline-block w-[85%]">{opt}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}

                                </div>
                              );
                            })}

                          </div>
                        ))}
                      </>
                    )}

                    {/* MỤC 7: ĐẶC THÙ NGÀNH (CHỨA SƠ ĐỒ CÂY CÔNG NGHỆ VÀ LỰA CHỌN KHẢO SÁT CHUYÊN SÂU PHỤ LỤC III) */}
                    {activeTab === 7 && (() => {
                      const currSector = session?.main_field || mainField || "Thương mại & Bán lẻ";
                      const filteredInds = industries.filter(ind => !ind.sector || ind.sector === currSector);
                      const isRetailOnly = selectedIndustryId === 1;

                      return (
                        <div className="space-y-6">

                          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Mục 7: Lĩnh vực chuyên biệt & Giải pháp công nghệ đặc thù</h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                              Xác định cơ cấu giải pháp và đối soát liên kết phụ thuộc công nghệ chuyên ngành hẹp (bám sát Phụ lục III).
                            </p>
                          </div>

                          {/* Thông tin ngành nghề khớp với hồ sơ đăng ký ban đầu */}
                          <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block mb-1">
                                Doanh nghiệp đang thực hiện:
                              </span>
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                                {session?.enterprise_name} (MST: {session?.tax_id})
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block mb-1">
                                Ngành nghề hoạt động chính đã chọn:
                              </span>
                              <span className="inline-block bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 px-2.5 py-1 rounded text-xs font-bold text-blue-700 dark:text-blue-300">
                                {industries.find(i => i.id === selectedIndustryId)?.name || session?.main_field}
                              </span>
                            </div>
                          </div>

                          {/* CÂU 7.1: Nghề hoạt động chính. Ẩn hoàn toàn nếu thuộc Bán lẻ (ID 1) */}
                          {!isRetailOnly ? (
                            <div className="space-y-2">
                              <label htmlFor="q7.1-profession" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                                Câu 7.1. Nghề hoạt động chính:
                              </label>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-400">
                                Vui lòng nhập nghề hoạt động/lĩnh vực kinh doanh chi tiết của doanh nghiệp:
                              </p>
                              <input
                                id="q7.1-profession"
                                type="text"
                                disabled={isSurveyCompleted}
                                // value={session?.answers["7.1_profession"] !== undefined ? session.answers["7.1_profession"] : (industries.find(i => i.id === selectedIndustryId)?.name || "")}
                                onChange={(e) => saveAnswer("7.1_profession", e.target.value)}
                                placeholder={isSurveyCompleted ? "" : "Ví dụ: Sản xuất cơ khí, lắp ráp thiết bị, du lịch nội địa..."}
                                className="block w-full px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-slate-50 dark:focus:bg-slate-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
                              />
                            </div>
                          ) : (
                            <div className="p-3.5 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs">
                              💡 <strong>Đặc thù ngành Bán lẻ:</strong> Theo Phụ lục I/III, phân ngành Bán lẻ chỉ yêu cầu tổng hợp khảo sát công cụ sử dụng trực tiếp dưới đây (không có câu chọn hay mô tả chi tiết ngành hẹp).
                            </div>
                          )}

                          {/* CÂU 7.2: Chọn giải pháp chuyển đổi đặc thù */}
                          <div className="space-y-3">
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                              {isRetailOnly
                                ? "Câu 7. Doanh nghiệp hiện đang sử dụng những giải pháp công nghệ nào sau đây?"
                                : "Câu 7.2. Doanh nghiệp hiện đang sử dụng những giải pháp công nghệ nào sau đây? (Có liên kết phụ thuộc chéo)"
                              }
                            </label>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {solutions.map((sol) => {
                                const isChecked = selectedSolutions.includes(sol.code);
                                return (
                                  <div
                                    key={sol.code}
                                    onClick={() => !isSurveyCompleted && handleSolutionToggle(sol.code)}
                                    className={`p-3 rounded-xl border transition flex flex-col justify-between ${isSurveyCompleted
                                      ? "cursor-not-allowed opacity-80"
                                      : "cursor-pointer"
                                      } ${isChecked
                                        ? "bg-emerald-50/40 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-450 text-emerald-800 dark:text-emerald-300 font-semibold shadow-sm"
                                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                                      }`}
                                  >
                                    <div className="flex items-start gap-4">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        readOnly
                                        disabled={isSurveyCompleted}
                                        className="mt-1 accent-emerald-500 shrink-0 disabled:opacity-50"
                                      />
                                      <div>
                                        <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 font-mono tracking-wider block">
                                          {sol.group}
                                        </span>
                                        <span className="text-xs">{sol.name}</span>
                                      </div>
                                    </div>

                                    {sol.depends_on_code && (
                                      <span className="text-[10px] text-slate-400 dark:text-slate-520 font-medium block mt-2.5 pl-6">
                                        * Yêu cầu có giải pháp nền tảng: <strong className="text-indigo-600 dark:text-indigo-400">{solutions.find(s => s.code === sol.depends_on_code)?.name || sol.depends_on_code}</strong>
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* SƠ ĐỒ CÂY LIÊN KẾT PHỤ THUỘC TRỰC QUAN */}
                          {renderTechDependencyTree()}

                        </div>
                      );
                    })()}
                  </div>

                </div>

                {/* PHẦN 2: BẢNG CHỈ SỐ DASHBOARD CHI TIẾT (TOPSIS SCORE) — ở view survey */}
                {isSurveyCompleted ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 transition-colors duration-200">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2 mb-4">
                      <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      Báo cáo đánh giá mức độ chuyển đổi số
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-5 text-center bg-gradient-to-tr from-slate-50 to-blue-50/30 dark:from-slate-800 dark:to-blue-950/20 p-5 rounded-2xl border border-slate-200 dark:border-blue-900/30 flex flex-col items-center justify-center">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Điểm chung cuộc</span>
                        <span className="text-3xl font-bold text-blue-600 dark:text-blue-400 font-mono mt-1">{topsisScore}</span>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 px-2.5 py-1 rounded mt-3">{dxLevel}</span>
                        <div className="mt-4 text-[10px] text-slate-400 dark:text-slate-500">Phương pháp: TOPSIS so sánh đa doanh nghiệp</div>
                      </div>
                      <div className="md:col-span-7 border-l border-slate-200 dark:border-slate-800 pl-0 md:pl-6">
                        <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center mb-2 flex items-center gap-1 justify-center">
                          <TrendingUp className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                          Ma trận chuyển đổi số của doanh nghiệp
                        </h4>
                        {renderRadarChart()}
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-900/60 text-xs text-indigo-800 dark:text-indigo-300">
                      <strong>Ý nghĩa cấp độ:</strong> {dxDescription}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 shadow-sm p-8 transition-colors duration-200 flex flex-col items-center justify-center text-center gap-4">
                    <Award className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                    <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400">
                      Báo cáo đánh giá mức độ chuyển đổi số
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 max-w-md">
                      Hoàn thành tất cả 6 mục khảo sát và nhấn nút <strong className="text-blue-600 dark:text-blue-400">"Hoàn thành khảo sát"</strong> để hệ thống tính điểm TOPSIS chung cuộc và hiển thị báo cáo chi tiết.
                    </p>
                    <div className="text-[10px] text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 border border-slate-200 dark:border-slate-700">
                      Tiến độ hiện tại: <strong className="text-blue-600 dark:text-blue-400">{completionInfo.percent}%</strong> ({completionInfo.completedTabsCount}/6 mục)
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ============ VIEW: RESULT ============ */}
            {currentView === "result" && isSurveyCompleted && (
              <motion.div
                key="view-result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col gap-6"
              >
                {/* Nút quay lại trang khảo sát */}
                <button
                  onClick={handleNavigateToSurvey}
                  className="self-start flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition rounded-xl text-xs font-semibold cursor-pointer border border-slate-200 dark:border-slate-800 shadow-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Quay lại trang khảo sát
                </button>

                {/* BẢNG CHỈ SỐ DASHBOARD CHI TIẾT (TOPSIS SCORE) */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 transition-colors duration-200">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Báo cáo đánh giá mức độ chuyển đổi số
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">

                    {/* Huy hiệu điểm số khổng lồ */}
                    <div className="md:col-span-5 text-center bg-gradient-to-tr from-slate-50 to-blue-50/30 dark:from-slate-800 dark:to-blue-950/20 p-5 rounded-2xl border border-slate-200 dark:border-blue-900/30 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Điểm chung cuộc</span>
                      <span className="text-3xl font-bold text-blue-600 dark:text-blue-400 font-mono mt-1">
                        {topsisScore}
                      </span>

                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 px-2.5 py-1 rounded mt-3">
                        {dxLevel}
                      </span>

                      <div className="mt-4 text-[10px] text-slate-400 dark:text-slate-500">
                        Phương pháp: TOPSIS so sánh đa doanh nghiệp
                      </div>
                    </div>

                    {/* Biểu đồ Radar SVG */}
                    <div className="md:col-span-7 border-l border-slate-200 dark:border-slate-800 pl-0 md:pl-6">
                      <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center mb-2 flex items-center gap-1 justify-center">
                        <TrendingUp className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                        Ma trận chuyển đổi số của doanh nghiệp
                      </h4>
                      {renderRadarChart()}
                    </div>

                  </div>

                  {/* Giải thích mức đánh giá */}
                  <div className="mt-4 p-3 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-900/60 text-xs text-indigo-800 dark:text-indigo-300">
                    <strong>Ý nghĩa cấp độ:</strong> {dxDescription}
                  </div>
                </div>

                {/* BÁO CÁO CHI TIẾT */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg p-5 transition-colors duration-200">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2 mb-4">
                    <ClipboardList className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Báo cáo chi tiết
                  </h3>

                  {advisorReport ? (
                    <AdvisorReportContainer reportText={advisorReport} />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center gap-4">
                      {/* Loading state — Đang chờ Agent tạo báo cáo */}
                      <div className="relative">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 dark:from-indigo-500/20 dark:to-blue-500/20 flex items-center justify-center">
                          <Loader2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-spin" />
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center">
                          <Bot className="w-2.5 h-2.5 text-white" />
                        </span>
                      </div>

                      <div className="max-w-sm space-y-2">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          Đang tạo báo cáo chuyên sâu...
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                          Trợ lý ảo đang thực hiện phân tích toàn diện kết quả khảo sát và tạo báo cáo chuyên sâu dành cho quý doanh nghiệp!
                        </p>
                      </div>

                      {/* Skeleton loading bars */}
                      <div className="w-full max-w-md space-y-3 mt-4">
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full w-3/4 bg-gradient-to-r from-indigo-200 to-blue-200 dark:from-indigo-900/60 dark:to-blue-900/60 rounded-full animate-pulse" />
                        </div>
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full w-1/2 bg-gradient-to-r from-indigo-200 to-blue-200 dark:from-indigo-900/60 dark:to-blue-900/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                        </div>
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full w-5/6 bg-gradient-to-r from-indigo-200 to-blue-200 dark:from-indigo-900/60 dark:to-blue-900/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </motion.div>
            )}

          </AnimatePresence>

        </section>

      </main>


      {/* ==========================================
          IN ẤN CERTIFICATE DÀNH RIÊNG (PRINT-ONLY) - CHƯƠNG 5 CỦA SRS
          HOÀN TOÀN ẨN KHI XEM TRÊN TRÌNH DUYỆT SCREEN
          TỰ ĐỘNG CHUYỂN HOÀN MỸ KHI window.print BAN HÀNH PHÁP LÝ
          CHỈ HIỂN THỊ KHI ĐÃ HOÀN THÀNH KHẢO SÁT
          ========================================== */}
      {isSurveyCompleted && (
        <section className="print-only max-w-2xl min-h-[256mm] mx-auto p-12 bg-white text-black font-sans leading-relaxed border-[8px] border-double border-slate-800 rounded">
          {/* Quốc hiệu tiêu ngữ */}
          <div className="grid grid-cols-2 gap-12 text-center mb-8 text-xs mt-8">
            <div>
              <p className="font-bold uppercase tracking-wider text-sm">TRUNG TÂM ĐÁNH GIÁ MỨC ĐỘ CHUYỂN ĐỔI SỐ DOANH NGHIỆP</p>
              <p className="border-t border-black w-[60%] mx-auto pb-1 pt-3 text-[11px] mb-2">Số: {session.id.toString().replace("session-", "").toUpperCase()}/2026/CN-SME-DX</p>
            </div>

            <div>
              <p className="font-bold uppercase text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-semibold text-xs underline underline-offset-4 tracking-widest mt-1">Độc lập - Tự do - Hạnh phúc</p>
            </div>
          </div>

          <div className="text-center mt-12 mb-8">
            <h1 className="font-bold uppercase text-xl tracking-wider">CHỨNG NHẬN MỨC ĐỘ CHUYỂN ĐỔI SỐ</h1>
            <p className="italic text-xs mt-2 text-slate-500">Ban hành kèm theo Báo cáo phân tích chuyên sâu</p>
          </div>

          {/* Thông tin hồ sơ đơn vị */}
          <div className="space-y-3 my-8 text-sm border-y border-dashed border-slate-300 p-2">
            <p>Tên doanh nghiệp: <strong className="uppercase">{session.enterprise_name}</strong></p>
            <p>Mã số thuế: <strong className="font-mono">{session.tax_id}</strong></p>
            <p>Lĩnh vực/Ngành nghề hoạt động: <strong>{industries.find(i => i.id === selectedIndustryId)?.name}</strong></p>
            <p>Thời gian thẩm định trực tuyến: <strong>{new Date().toLocaleDateString("vi-VN")}</strong></p>
          </div>

          {/* Kết quả chấm điểm TOPSIS chuẩn tắc */}
          <div className="bg-slate-50 p-6 rounded border border-slate-200 my-6">
            <div className="text-center mb-4">
              <p className="text-xs uppercase font-semibold text-slate-500">Điểm số (TOPSIS Score)</p>
              <p className="text-4xl font-bold font-mono text-blue-700 mt-2">{topsisScore}</p>
            </div>

            <div className="text-center">
              <span className="font-bold text-white bg-slate-800 px-4 py-1 rounded text-xs inline-block uppercase">{dxLevel}</span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600 text-justify">
              <strong>Mô tả hiện trạng:</strong> {dxDescription}
            </p>
          </div>

          {/* LỘ TRÌNH ĐẦU TƯ CÔNG NGHỆ KHUYÊN DÙNG (CÁ NHÂN HÓA BỞI AI) */}
          {/* <div className="space-y-4 my-8 p-2">
            <h3 className="font-bold text-xs uppercase border-b border-black pb-1">LỘ TRÌNH ĐỀ XUẤT CÔNG NGHỆ CHUYÊN BIỆT</h3>
            <p className="text-xs leading-relaxed text-justify">
              Căn cứ trên kết quả đối soát liên kết phụ thuộc công nghệ hẹp, doanh nghiệp cần tập trung bổ sung các mảng đầu tư hạ tầng lõi sau:
            </p>

            <ul className="list-disc pl-5 text-xs space-y-2"> */}
          {/* Nếu thiếu giải pháp nền tảng nào thì AI đề xuất bù */}
          {/* {solutions.filter(s => s.depends_on_code).map(sol => {
                const isChildSelected = selectedSolutions.includes(sol.code);
                const parentSolution = solutions.find(s => s.code === sol.depends_on_code);
                const isParentSelected = parentSolution ? selectedSolutions.includes(parentSolution.code) : false;

                if (isChildSelected && !isParentSelected && parentSolution) {
                  return (
                    <li key={sol.code} className="text-xs text-slate-700">
                      <strong>Đầu tư khẩn cấp:</strong> Khôi phục trạng thái chuẩn của <strong>{parentSolution.name}</strong> nhằm đảm bảo hiệu quả vận hành tối đa cho giải pháp đầu cuối <strong>{sol.name}</strong> đang có.
                    </li>
                  );
                }
                return null;
              })}
              <li className="text-xs text-slate-700">
                Đẩy mạnh số hóa quy trình và tích hợp mảng Phân dữ liệu thông minh nhằm tiến tới Cấp độ 4: Tối ưu.
              </li>
              <li className="text-xs text-slate-700">
                Cập nhật định kỳ kế hoạch ngân sách và phân công nhân lực thâm nhập sâu công nghệ số theo khuyến nghị Quyết định 1567.
              </li>
            </ul>
          </div> */}

          {/* Chữ ký đóng dấu hành chính */}
          <div className="gap-12 text-center mt-12 text-xs mb-8">
            {/* <div>
            <p className="font-bold uppercase">Đại Diện Doanh Nghiệp</p>
            <p className="italic text-[10px] text-slate-500 mt-1">(Ký, ghi rõ họ tên và đóng dấu)</p>
            <div className="h-20"></div>
            <p className="font-bold border-t border-slate-200 pt-1 w-32 mx-auto uppercase">{session.enterprise_name}</p>
          </div> */}

            <div>
              <p className="font-bold uppercase">Hội Đồng Thẩm Định SME-DX</p>
              <p className="italic text-[10px] text-slate-500 mt-1">(Bút phê số hóa trực tuyến)</p>
              <div className="h-12 flex justify-center items-center">
                <span className="border-2 border-red-600 rounded text-red-600 uppercase font-bold text-[10px] px-2 py-1 rotate-6">
                  ĐÃ THẨM ĐỊNH (ONLINE ID: {session.id})
                </span>
              </div>
              <div className="h-8"></div>
              <p className="font-bold mx-auto uppercase">TRUNG TÂM ĐÁNH GIÁ MỨC ĐỘ CHUYỂN ĐỔI SỐ DOANH NGHIỆP</p>
            </div>
          </div>

        </section>
      )}


      {/* FOOTER */}
      <footer className="no-print bg-slate-800 text-slate-400 py-6 px-6 text-center text-[11px] border-t border-slate-700 mt-12">
        <div className="max-w-7xl mx-auto space-y-2">
          <p className="font-semibold text-slate-300 text-xs">
            Hệ thống Tự Đánh giá Mức độ Chuyển đổi số doanh nghiệp nhỏ và vừa (SME)
          </p>
          <p>
            Thiết kế và phát triển bởi Ban Số Hóa Quốc Gia. Tư liệu quy chuẩn bám sát Quyết định số 1567/QĐ-BKHCN.
          </p>
          <p className="text-slate-500 font-mono">
            Phiên bản: 1.0.0-Beta | Local Time: 2026-06-04
          </p>
        </div>
      </footer>

      {/* ============================================================ */}
      {/* CONFLICT PANEL MODAL — Hiển thị khi phát hiện mâu thuẫn     */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showConflictPanel && conflictResult.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-red-50 dark:bg-red-950/30 flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-bold text-red-900 dark:text-red-200">
                    Phát hiện {conflictResult.filter(c => c.severity === "hard").length} mâu thuẫn cần kiểm tra
                  </h2>
                  <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">
                    Hệ thống phát hiện một số điểm không nhất quán trong kết quả khảo sát. Bạn có thể xử lý hoặc bỏ qua.
                  </p>
                </div>
              </div>

              {/* Conflict List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                {/* Hard conflicts */}
                {conflictResult.filter(c => c.severity === "hard").map((conflict, idx) => (
                  <div
                    key={`hard-${idx}`}
                    className="rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-950/20 p-4"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="flex-shrink-0 mt-0.5 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 uppercase tracking-wider">
                        Mâu thuẫn
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-red-900 dark:text-red-200 leading-snug">
                          {conflict.title}
                        </p>
                        <p className="text-xs text-red-700 dark:text-red-400 mt-1.5 leading-relaxed">
                          {conflict.description}
                        </p>
                        {conflict.affected_questions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {conflict.affected_questions.map(q => (
                              <span key={q} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">
                                Câu {q}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Soft conflicts (dependency hints) */}
                {conflictResult.filter(c => c.severity === "soft").length > 0 && (
                  <details className="rounded-xl border border-amber-200 dark:border-amber-800/50 overflow-hidden">
                    <summary className="flex items-center gap-2 px-4 py-3 bg-amber-50 dark:bg-amber-950/20 cursor-pointer text-sm font-semibold text-amber-800 dark:text-amber-300 select-none">
                      <HelpCircle className="w-4 h-4 flex-shrink-0" />
                      {conflictResult.filter(c => c.severity === "soft").length} gợi ý kiểm tra phụ thuộc (không bắt buộc)
                    </summary>
                    <div className="px-4 py-3 space-y-3 bg-amber-50/50 dark:bg-amber-950/10">
                      {conflictResult.filter(c => c.severity === "soft").map((conflict, idx) => (
                        <div key={`soft-${idx}`} className="text-xs">
                          <p className="font-medium text-amber-800 dark:text-amber-300">{conflict.title}</p>
                          <p className="text-amber-700 dark:text-amber-400 mt-0.5 leading-relaxed">{conflict.description}</p>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex-shrink-0">
                <div className="flex-1 text-xs text-slate-500 dark:text-slate-400">
                  Chat với trợ lý hoặc chỉnh sửa form để giải quyết mâu thuẫn, sau đó bấm lại "Hoàn thành".
                </div>
                <button
                  onClick={handleDismissConflictPanel}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all active:scale-[0.97] flex items-center gap-2 shadow-md shadow-blue-600/25 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Xử lý mâu thuẫn
                </button>
                <button
                  onClick={handleForceComplete}
                  disabled={isCompleting}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.97] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isCompleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-4 h-4" />
                      Bỏ qua & Hoàn thành
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>

  );
}
