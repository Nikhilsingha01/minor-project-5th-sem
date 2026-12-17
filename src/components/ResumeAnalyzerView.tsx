"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  FileText,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import type { CareerRecord, ResumeRecord } from "@/types/database";

interface ResumeAnalyzerViewProps {
  careers: CareerRecord[];
  initialCareerSlug: string;
  initialHistory: ResumeRecord[];
}

export function ResumeAnalyzerView({
  careers,
  initialCareerSlug,
  initialHistory,
}: ResumeAnalyzerViewProps) {
  const router = useRouter();
  const [careerSlug, setCareerSlug] = useState(initialCareerSlug);
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ResumeRecord[]>(initialHistory);
  const [activeResume, setActiveResume] = useState<ResumeRecord | null>(
    initialHistory[0] ?? null
  );

  async function handleAnalyze(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!file) {
      setError("Please select a PDF resume first.");
      return;
    }

    setError(null);
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("careerSlug", careerSlug);

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to analyze resume. Please retry.");
        return;
      }

      const analyzed = data.resume as ResumeRecord;
      setHistory((prev) => [analyzed, ...prev]);
      setActiveResume(analyzed);
      setFile(null);
      router.refresh();
    } catch {
      setError("Network error analyzing resume. Please retry.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <form onSubmit={handleAnalyze} className="card-surface p-6">
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="resume-career"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Target Role
            </label>
            <select
              id="resume-career"
              value={careerSlug}
              onChange={(e) => setCareerSlug(e.target.value)}
              className="input-field mt-1.5"
            >
              {careers.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="resume-pdf"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Resume PDF (Max 5 MB)
            </label>
            <label
              htmlFor="resume-pdf"
              className="mt-1.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#DFCBB0] bg-[#FAF6EE] px-4 py-2.5 text-sm text-[#2E2A25] hover:bg-[#F3ECDF]"
            >
              <Upload className="h-4 w-4 shrink-0 text-[#B5603C]" />
              <span className="truncate">
                {file ? file.name : "Choose text-based PDF resume..."}
              </span>
              <input
                id="resume-pdf"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  setError(null);
                  setFile(e.target.files?.[0] ?? null);
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={analyzing || !file}
              className="btn-primary w-full text-sm"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing PDF...
                </>
              ) : (
                <>
                  <FileSearch className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {file && (
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={analyzing}
              className="btn-secondary shrink-0 py-1.5 px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      )}

      {!activeResume ? (
        <div className="card-surface p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#6F675C]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25]">
            No resumes analyzed yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6F675C]">
            Upload your PDF resume above to get an ATS-style compatibility score,
            missing role keywords, and line-by-line improvement edits.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Resume Report */}
          <div className="space-y-5 lg:col-span-8">
            <div className="card-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EADFCB] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                    {activeResume.target_role} · {activeResume.file_name}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#2E2A25]">
                    ATS Readiness Report
                  </h2>
                </div>
                <div className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-2 text-center">
                  <span className="font-serif text-3xl font-semibold text-[#B5603C]">
                    {activeResume.ats_score ?? 0}
                  </span>
                  <span className="text-sm text-[#6F675C]"> / 100</span>
                  <p className="text-[10px] uppercase tracking-wider text-[#6F675C]">
                    ATS Score (Guidance)
                  </p>
                </div>
              </div>

              {activeResume.summary_feedback && (
                <p className="mt-4 text-sm leading-relaxed text-[#2E2A25]">
                  {activeResume.summary_feedback}
                </p>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4F5E3F]">
                    What Works Well
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#2E2A25]">
                    {activeResume.strengths.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D8F69]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                    Missing Role Keywords
                  </h3>
                  {activeResume.missing_keywords.length === 0 ? (
                    <p className="mt-2.5 text-sm text-[#6F675C]">
                      No major keywords missing for this target role.
                    </p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeResume.missing_keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-lg border border-[#DFB8AA] bg-[#F6EAE3] px-2.5 py-1 text-xs font-medium text-[#7A351A]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Line-by-line suggestions */}
            <div className="card-surface p-6">
              <h3 className="font-serif text-xl font-semibold text-[#2E2A25]">
                Line-by-Line Improvement Suggestions
              </h3>
              <div className="mt-4 space-y-4">
                {activeResume.line_suggestions.map((item, idx) => (
                  <div
                    key={`${idx}-${item.original_line.slice(0, 20)}`}
                    className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-4 text-sm"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6F675C]">
                      Original line
                    </p>
                    <p className="mt-1 rounded-lg bg-[#FFFDF8] px-3 py-2 text-[#6F675C] line-through">
                      {item.original_line}
                    </p>

                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#4F5E3F]">
                      Suggested rewrite
                    </p>
                    <p className="mt-1 rounded-lg border border-[#C7D3BA] bg-[#EEF2E9]/70 px-3 py-2 font-medium text-[#2E2A25]">
                      {item.improved_line}
                    </p>

                    <p className="mt-2 text-xs text-[#6F675C]">
                      <strong>Why:</strong> {item.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* History Sidebar */}
          <div className="lg:col-span-4">
            <div className="card-surface p-5">
              <h3 className="font-serif text-lg font-semibold text-[#2E2A25]">
                Past Uploads ({history.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {history.map((item) => {
                  const selected = item.id === activeResume.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveResume(item)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                        selected
                          ? "border-[#B5603C] bg-[#F6EAE3]/70"
                          : "border-[#EADFCB] bg-[#FAF6EE] hover:bg-[#F3ECDF]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#2E2A25]">
                          {item.file_name}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#FFFDF8] px-2 py-0.5 text-xs font-semibold text-[#B5603C] border border-[#EADFCB]">
                          {item.ats_score ?? 0}%
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#6F675C]">
                        {item.target_role} ·{" "}
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
