"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import type { AssessmentQuestionRecord } from "@/types/database";

interface AssessmentRunnerProps {
  questions: AssessmentQuestionRecord[];
  initialAssessmentId: string | null;
  initialAnswers: Record<string, string>;
  hasCompletedAssessment: boolean;
  isRetake: boolean;
}

const DIMENSION_LABELS: Record<AssessmentQuestionRecord["dimension"], string> = {
  aptitude: "Aptitude",
  interest: "Interests",
  personality: "Work Personality",
};

export function AssessmentRunner({
  questions,
  initialAssessmentId,
  initialAnswers,
  hasCompletedAssessment,
  isRetake,
}: AssessmentRunnerProps) {
  const router = useRouter();
  const [startedRetake, setStartedRetake] = useState(
    isRetake || !hasCompletedAssessment
  );
  const [assessmentId, setAssessmentId] = useState<string | null>(
    initialAssessmentId
  );
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const firstUnanswered = questions.findIndex((q) => !initialAnswers[q.id]);
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!startedRetake && hasCompletedAssessment) {
    return (
      <div className="card-surface p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#7D8F69]" />
        <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2E2A25]">
          You already have a completed assessment
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#6F675C]">
          You can view your top 5 AI career recommendations now or start a fresh
          retake anytime.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/recommendations" className="btn-primary text-sm">
            View Top 5 Recommendations
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setStartedRetake(true);
              setAssessmentId(null);
              setAnswers({});
              setCurrentIndex(0);
            }}
            className="btn-secondary text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Retake Assessment
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-sm text-[#6F675C]">
          No active assessment questions are available right now.
        </p>
      </div>
    );
  }

  const question = questions[currentIndex];
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  async function selectOption(optionId: string) {
    const nextAnswers = { ...answers, [question.id]: optionId };
    setAnswers(nextAnswers);
    setError(null);
    setSaveState("saving");

    try {
      const res = await fetch("/api/assessment/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId, answers: nextAnswers }),
      });
      const data = await res.json();
      if (res.ok && data.assessmentId) {
        setAssessmentId(data.assessmentId);
        setSaveState("saved");
      } else {
        setSaveState("idle");
      }
    } catch {
      setSaveState("idle");
    }
  }

  async function handleSubmitAssessment() {
    if (answeredCount < questions.length) {
      setError(
        `Please answer all ${questions.length} questions (${
          questions.length - answeredCount
        } left).`
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not analyze assessment. Please retry.");
        return;
      }

      router.push("/recommendations");
      router.refresh();
    } catch {
      setError("Network error analyzing assessment. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <div className="card-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#6F675C]">
          <span>
            Question {currentIndex + 1} of {questions.length} ·{" "}
            <strong className="text-[#2E2A25]">
              {answeredCount}/{questions.length} answered
            </strong>
          </span>
          <span>
            {saveState === "saving"
              ? "Saving progress..."
              : saveState === "saved"
              ? "Progress saved"
              : `${progressPct}% complete`}
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
          <div
            className="h-full rounded-full bg-[#7D8F69] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Question Jump Dots */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-7 w-7 rounded-lg text-xs font-semibold transition-colors ${
                  isCurrent
                    ? "bg-[#B5603C] text-[#FFFDF8]"
                    : isAnswered
                    ? "bg-[#EEF2E9] text-[#4F5E3F]"
                    : "border border-[#EADFCB] bg-[#FAF6EE] text-[#6F675C]"
                }`}
                aria-label={`Jump to question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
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
          {answeredCount === questions.length && (
            <button
              type="button"
              onClick={handleSubmitAssessment}
              disabled={submitting}
              className="btn-secondary shrink-0 py-1.5 px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Active Question Card */}
      <div className="card-surface p-6 sm:p-8">
        <span
          className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
            question.dimension === "aptitude"
              ? "bg-[#F6EAE3] text-[#B5603C]"
              : question.dimension === "interest"
              ? "bg-[#EEF2E9] text-[#4F5E3F]"
              : "bg-[#F3ECDF] text-[#2E2A25]"
          }`}
        >
          {DIMENSION_LABELS[question.dimension]}
        </span>

        <h2 className="mt-4 font-serif text-xl font-semibold leading-snug text-[#2E2A25] sm:text-2xl">
          {question.prompt}
        </h2>

        <div className="mt-6 space-y-3">
          {question.options.map((opt) => {
            const selected = answers[question.id] === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => selectOption(opt.id)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-[#B5603C] bg-[#F6EAE3]/75"
                    : "border-[#EADFCB] bg-[#FAF6EE] hover:bg-[#F3ECDF]/75"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    selected
                      ? "border-[#B5603C] bg-[#B5603C] text-[#FFFDF8]"
                      : "border-[#CFC2AC] bg-[#FFFDF8] text-[#6F675C]"
                  }`}
                >
                  {opt.id.toUpperCase()}
                </span>
                <span className="text-sm leading-relaxed text-[#2E2A25]">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EADFCB] pt-5">
          <button
            type="button"
            disabled={currentIndex === 0 || submitting}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="btn-secondary text-sm disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
              }
              className="btn-primary text-sm"
            >
              Next Question
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || answeredCount < questions.length}
              onClick={handleSubmitAssessment}
              className="btn-primary text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Top 5 Career Matches...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Get Top 5 Recommendations
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
