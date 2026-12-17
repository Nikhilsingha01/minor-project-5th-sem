"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  Play,
  RefreshCw,
  Send,
} from "lucide-react";
import type { CareerRecord, InterviewRecord } from "@/types/database";

interface MockInterviewViewProps {
  careers: CareerRecord[];
  initialCareerSlug: string;
  initialHistory: InterviewRecord[];
}

export function MockInterviewView({
  careers,
  initialCareerSlug,
  initialHistory,
}: MockInterviewViewProps) {
  const router = useRouter();
  const [careerSlug, setCareerSlug] = useState(initialCareerSlug);
  const [difficulty, setDifficulty] = useState<
    "fresher" | "internship" | "junior"
  >("fresher");

  const [history, setHistory] = useState<InterviewRecord[]>(initialHistory);
  const [activeSession, setActiveSession] = useState<InterviewRecord | null>(
    initialHistory.find((i) => i.status === "in_progress") ?? null
  );
  const [selectedReview, setSelectedReview] = useState<InterviewRecord | null>(
    initialHistory.find((i) => i.status === "completed") ?? null
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setError(null);
    setStarting(true);
    try {
      const res = await fetch("/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerSlug, difficulty }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to start mock interview.");
        return;
      }
      const created = data.interview as InterviewRecord;
      setActiveSession(created);
      setSelectedReview(null);
      setAnswers({});
      setHistory((prev) => [created, ...prev]);
    } catch {
      setError("Network error starting mock interview. Please retry.");
    } finally {
      setStarting(false);
    }
  }

  async function handleSubmitAnswers(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!activeSession) return;

    const missing = activeSession.questions.filter(
      (q) => !(answers[q.id] || "").trim()
    );
    if (missing.length > 0) {
      setError(`Please type an answer for all ${activeSession.questions.length} questions.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/interview/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: activeSession.id,
          answers: activeSession.questions.map((q) => ({
            question_id: q.id,
            user_answer: answers[q.id].trim(),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not evaluate answers. Please retry.");
        return;
      }
      const evaluated = data.interview as InterviewRecord;
      setHistory((prev) =>
        prev.map((item) => (item.id === evaluated.id ? evaluated : item))
      );
      setActiveSession(null);
      setSelectedReview(evaluated);
      router.refresh();
    } catch {
      setError("Network error evaluating answers. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Start Bar */}
      <div className="card-surface p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="interview-career"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Interview Role
            </label>
            <select
              id="interview-career"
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

          <div className="md:col-span-3">
            <label
              htmlFor="interview-level"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Experience Level
            </label>
            <select
              id="interview-level"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(
                  e.target.value as "fresher" | "internship" | "junior"
                )
              }
              className="input-field mt-1.5"
            >
              <option value="internship">Internship</option>
              <option value="fresher">Fresher / Entry-Level</option>
              <option value="junior">Junior (0–2 yrs)</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <button
              type="button"
              disabled={starting}
              onClick={handleStart}
              className="btn-primary w-full text-sm"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Preparing 5 Questions...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Start New Mock Interview
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={activeSession ? () => handleSubmitAnswers() : handleStart}
            className="btn-secondary shrink-0 py-1.5 px-3 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {activeSession ? (
            <form onSubmit={handleSubmitAnswers} className="card-surface p-6 space-y-6">
              <div className="border-b border-[#EADFCB] pb-4">
                <span className="rounded-full bg-[#F6EAE3] px-3 py-0.5 text-xs font-semibold uppercase text-[#B5603C]">
                  {activeSession.difficulty} session
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2E2A25]">
                  {activeSession.role_title} Mock Interview
                </h2>
                <p className="mt-1 text-xs text-[#6F675C]">
                  Type clear, structured answers for all 5 questions below, then
                  submit for AI scoring and feedback.
                </p>
              </div>

              <div className="space-y-5">
                {activeSession.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6F675C]">
                      <span>Question {idx + 1}</span>
                      <span>· {q.category}</span>
                      <span>· {q.focus_skill}</span>
                    </div>
                    <p className="mt-2 font-medium text-[#2E2A25]">
                      {q.question}
                    </p>
                    <textarea
                      rows={4}
                      required
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your answer clearly (use concrete examples where relevant)..."
                      className="input-field mt-3"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating Your Answers...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Interview for AI Feedback
                  </>
                )}
              </button>
            </form>
          ) : selectedReview && selectedReview.status === "completed" ? (
            <div className="card-surface p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EADFCB] pb-4">
                <div>
                  <span className="rounded-full bg-[#EEF2E9] px-3 py-0.5 text-xs font-semibold uppercase text-[#4F5E3F]">
                    Completed · {selectedReview.difficulty}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2E2A25]">
                    {selectedReview.role_title} Evaluation
                  </h2>
                </div>
                <div className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-2 text-center">
                  <span className="font-serif text-3xl font-semibold text-[#B5603C]">
                    {selectedReview.overall_score ?? 0}
                  </span>
                  <span className="text-sm text-[#6F675C]"> / 100</span>
                </div>
              </div>

              {selectedReview.overall_feedback && (
                <p className="text-sm leading-relaxed text-[#2E2A25]">
                  {selectedReview.overall_feedback}
                </p>
              )}

              <div className="space-y-4">
                {selectedReview.answers.map((ev, idx) => (
                  <div
                    key={ev.question_id}
                    className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[#2E2A25]">
                        Q{idx + 1}. {ev.question}
                      </p>
                      <span className="shrink-0 rounded-full bg-[#FFFDF8] border border-[#EADFCB] px-2.5 py-0.5 text-xs font-semibold text-[#B5603C]">
                        {ev.score} / 10
                      </span>
                    </div>
                    <p className="rounded-xl bg-[#FFFDF8] p-3 text-xs text-[#6F675C]">
                      <strong className="text-[#2E2A25]">Your answer:</strong>{" "}
                      {ev.user_answer}
                    </p>
                    <p className="text-xs leading-relaxed text-[#2E2A25]">
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#7D8F69]" />
                      <strong>Feedback:</strong> {ev.feedback}
                    </p>
                    <p className="text-xs leading-relaxed text-[#6F675C]">
                      <strong className="text-[#B5603C]">How to sharpen:</strong>{" "}
                      {ev.improvement_tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card-surface p-10 text-center">
              <Mic className="mx-auto h-10 w-10 text-[#B5603C]" />
              <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25]">
                Practice role-specific interviews
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6F675C]">
                Choose your target role and difficulty level above, then click
                &ldquo;Start New Mock Interview&rdquo; to answer 5 structured
                questions.
              </p>
            </div>
          )}
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-4">
          <div className="card-surface p-5">
            <h3 className="font-serif text-lg font-semibold text-[#2E2A25]">
              Session History ({history.length})
            </h3>
            {history.length === 0 ? (
              <p className="mt-2 text-xs text-[#6F675C]">
                Completed mock interviews will appear here so you can track
                improvement over time.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {history.map((item) => {
                  const isCurrent =
                    activeSession?.id === item.id ||
                    (!activeSession && selectedReview?.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.status === "in_progress") {
                          setActiveSession(item);
                          setSelectedReview(null);
                        } else {
                          setActiveSession(null);
                          setSelectedReview(item);
                        }
                      }}
                      className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                        isCurrent
                          ? "border-[#B5603C] bg-[#F6EAE3]/70"
                          : "border-[#EADFCB] bg-[#FAF6EE] hover:bg-[#F3ECDF]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#2E2A25]">
                          {item.role_title}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#FFFDF8] px-2 py-0.5 text-[11px] font-semibold text-[#4F5E3F] border border-[#EADFCB]">
                          {item.status === "completed"
                            ? `${item.overall_score ?? 0}%`
                            : "In Progress"}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] capitalize text-[#6F675C]">
                        {item.difficulty} ·{" "}
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
