"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import { CheckCircle2, FileDown, Loader2, Sparkles } from "lucide-react";
import type {
  AssessmentRecord,
  CareerRecord,
  ProfileRecord,
  RoadmapRecord,
  TaskRecord,
} from "@/types/database";

interface PdfReportViewProps {
  studentName: string;
  email: string;
  profile: ProfileRecord | null;
  assessment: AssessmentRecord | null;
  chosenCareer: CareerRecord | null;
  roadmap: RoadmapRecord | null;
  tasks: TaskRecord[];
}

export function PdfReportView({
  studentName,
  email,
  profile,
  assessment,
  chosenCareer,
  roadmap,
  tasks,
}: PdfReportViewProps) {
  const [downloading, setDownloading] = useState(false);

  function handleDownloadPdf() {
    setDownloading(true);
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 44;
      const contentWidth = pageWidth - margin * 2;
      let y = 52;

      const ensureSpace = (needed = 24) => {
        if (y + needed > pageHeight - 48) {
          doc.addPage();
          y = 52;
        }
      };

      const addHeading = (title: string) => {
        ensureSpace(34);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(181, 96, 60);
        doc.text(title, margin, y);
        y += 8;
        doc.setDrawColor(234, 223, 203);
        doc.line(margin, y, pageWidth - margin, y);
        y += 16;
      };

      const addParagraph = (text: string, bold = false, size = 10.5) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        doc.setTextColor(46, 42, 37);
        const lines = doc.splitTextToSize(text, contentWidth);
        for (const line of lines) {
          ensureSpace(16);
          doc.text(line, margin, y);
          y += 14;
        }
      };

      // Cover Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(46, 42, 37);
      doc.text("AI Career Guidance Report", margin, y);
      y += 20;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(111, 103, 92);
      doc.text(
        `Prepared for ${studentName} (${email}) · Generated ${new Date().toLocaleDateString()}`,
        margin,
        y
      );
      y += 24;

      // Profile Section
      addHeading("1. Student Profile");
      addParagraph(
        `Education: ${profile?.education_level ?? "Not specified"} | Branch: ${
          profile?.branch ?? "Not specified"
        } | Grad Year: ${profile?.graduation_year ?? "—"}`
      );
      addParagraph(
        `Weekly Study Budget: ${profile?.weekly_study_hours ?? 10} hrs/week | Preferred Work Style: ${
          profile?.preferred_work_style ?? "Not specified"
        }`
      );
      if (chosenCareer) {
        addParagraph(`Active Target Career: ${chosenCareer.title}`, true);
      }
      y += 8;

      // Assessment Recommendations
      addHeading("2. Assessment & Top 5 Career Recommendations");
      if (!assessment || !assessment.recommendations?.length) {
        addParagraph("No completed career assessment recorded yet.");
      } else {
        addParagraph(
          `Guidance Notice: ${assessment.ai_disclaimer}`,
          false,
          9.5
        );
        y += 4;
        assessment.recommendations.forEach((rec, idx) => {
          ensureSpace(64);
          addParagraph(
            `#${idx + 1} ${rec.career_title} — ${rec.match_score}% Match`,
            true,
            11
          );
          addParagraph(`Reasons: ${rec.reasons.join("; ")}`, false, 9.5);
          addParagraph(
            `Required Skills: ${rec.required_skills.join(", ")}`,
            false,
            9.5
          );
          addParagraph(`First Step: ${rec.first_step}`, false, 9.5);
          y += 6;
        });
      }

      // Roadmap Section
      addHeading("3. Personalized Study Roadmap");
      if (!roadmap || tasks.length === 0) {
        addParagraph("No active roadmap generated yet.");
      } else {
        const doneCount = tasks.filter((t) => t.is_completed).length;
        addParagraph(
          `${roadmap.career_title} (${roadmap.total_months}-Month Plan · ${roadmap.weekly_hours} hrs/week) — ${doneCount}/${tasks.length} tasks completed`,
          true
        );
        if (roadmap.overview) {
          addParagraph(roadmap.overview, false, 9.5);
        }
        y += 4;

        let currentMonth = 0;
        for (const task of tasks) {
          if (task.month_number !== currentMonth) {
            currentMonth = task.month_number;
            ensureSpace(26);
            y += 4;
            addParagraph(
              `Month ${currentMonth}: ${task.month_theme || "Focused Execution"}`,
              true,
              11
            );
          }
          const prefix = task.is_completed ? "[DONE]" : "[ ]";
          addParagraph(
            `${prefix} (${task.task_type}, ${task.estimated_hours}h) ${task.title}`,
            false,
            9.5
          );
        }
      }

      doc.save("career-guidance-report.pdf");
    } finally {
      setDownloading(false);
    }
  }

  const completedTasks = tasks.filter((t) => t.is_completed).length;

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
            Ready-to-Share Career Readiness Summary
          </h2>
          <p className="mt-1 text-xs text-[#6F675C]">
            Includes your profile, assessment recommendations, and active roadmap
            checklist.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="btn-primary text-sm"
        >
          {downloading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Building PDF...
            </>
          ) : (
            <>
              <FileDown className="h-4 w-4" />
              Download PDF Report
            </>
          )}
        </button>
      </div>

      {/* Preview */}
      <div className="card-surface space-y-6 p-6 sm:p-8">
        <div className="border-b border-[#EADFCB] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
            Report Preview
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#2E2A25]">
            {studentName} · Career Guidance Dossier
          </h3>
          <p className="mt-1 text-xs text-[#6F675C]">
            {email} · {profile?.education_level || "Education pending"} ·{" "}
            {profile?.branch || "Branch pending"} ·{" "}
            {profile?.weekly_study_hours ?? 10} hrs/wk
          </p>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-[#2E2A25]">
            Assessment Recommendations
          </h4>
          {!assessment || !assessment.recommendations?.length ? (
            <p className="mt-2 text-sm text-[#6F675C]">
              Complete your career assessment to populate top 5 matches here.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="flex items-start gap-2 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-3 text-xs text-[#6F675C]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B5603C]" />
                {assessment.ai_disclaimer}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {assessment.recommendations.map((rec, i) => (
                  <div
                    key={rec.career_slug}
                    className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#B5603C]">
                        Rank #{i + 1}
                      </span>
                      <span className="rounded-full bg-[#EEF2E9] px-2.5 py-0.5 text-xs font-semibold text-[#4F5E3F]">
                        {rec.match_score}% Match
                      </span>
                    </div>
                    <p className="mt-1.5 font-serif text-base font-semibold text-[#2E2A25]">
                      {rec.career_title}
                    </p>
                    <p className="mt-1 text-xs text-[#6F675C]">
                      First step: {rec.first_step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#EADFCB] pt-5">
          <h4 className="font-serif text-lg font-semibold text-[#2E2A25]">
            Roadmap Snapshot
          </h4>
          {!roadmap || tasks.length === 0 ? (
            <p className="mt-2 text-sm text-[#6F675C]">
              Generate a study roadmap to include your monthly tasks in this PDF.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-medium text-[#2E2A25]">
                {roadmap.career_title} · {completedTasks}/{tasks.length} items
                completed
              </p>
              <ul className="space-y-1.5 text-xs text-[#6F675C]">
                {tasks.slice(0, 8).map((t) => (
                  <li key={t.id} className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        t.is_completed ? "text-[#4F5E3F]" : "text-[#CFC2AC]"
                      }`}
                    />
                    <span>
                      Month {t.month_number} ({t.task_type}): {t.title}
                    </span>
                  </li>
                ))}
                {tasks.length > 8 && (
                  <li className="italic">
                    + {tasks.length - 8} more tasks included in downloaded PDF
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
