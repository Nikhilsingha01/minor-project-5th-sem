"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { CareerRecommendationItem } from "@/types/database";

interface RecommendationsViewProps {
  recommendations: CareerRecommendationItem[];
  chosenCareerSlug: string | null;
  disclaimer: string;
}

export function RecommendationsView({
  recommendations,
  chosenCareerSlug,
  disclaimer,
}: RecommendationsViewProps) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    chosenCareerSlug
  );
  const [choosingSlug, setChoosingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChoose(careerSlug: string, navigateTo?: string) {
    setError(null);
    setChoosingSlug(careerSlug);
    try {
      const res = await fetch("/api/recommendations/choose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerSlug }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save career choice.");
        return;
      }
      setSelectedSlug(careerSlug);
      if (navigateTo) {
        router.push(navigateTo);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving target career.");
    } finally {
      setChoosingSlug(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-[#EADFCB] bg-[#FFFDF8] p-4 text-xs leading-relaxed text-[#6F675C]">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#B5603C]" />
        <p>
          <strong className="text-[#2E2A25]">Guidance notice:</strong> {disclaimer}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          {error}
        </div>
      )}

      <div className="space-y-5">
        {recommendations.map((rec, idx) => {
          const isChosen = selectedSlug === rec.career_slug;
          const isSaving = choosingSlug === rec.career_slug;

          return (
            <article
              key={rec.career_slug}
              className={`card-surface p-6 transition-colors ${
                isChosen ? "border-[#7D8F69] ring-1 ring-[#7D8F69]/40" : ""
              }`}
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#EADFCB] pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F3ECDF] px-2.5 py-0.5 text-xs font-semibold text-[#2E2A25]">
                      Rank #{idx + 1}
                    </span>
                    <span className="rounded-full bg-[#EEF2E9] px-3 py-0.5 text-xs font-semibold text-[#4F5E3F]">
                      {rec.match_score}% Match
                    </span>
                    {isChosen && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#7D8F69] px-2.5 py-0.5 text-xs font-medium text-[#FFFDF8]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active Target Career
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2E2A25]">
                    {rec.career_title}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isSaving || isChosen}
                    onClick={() => handleChoose(rec.career_slug)}
                    className={
                      isChosen
                        ? "btn-secondary text-xs"
                        : "btn-primary text-xs"
                    }
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isChosen ? (
                      "Selected Target"
                    ) : (
                      "Choose This Career"
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() =>
                      handleChoose(
                        rec.career_slug,
                        `/skill-gap?career=${encodeURIComponent(rec.career_slug)}`
                      )
                    }
                    className="btn-secondary text-xs"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[#7D8F69]" />
                    Skill Gap
                  </button>
                  <Link
                    href={`/explore/${rec.career_slug}`}
                    className="btn-secondary text-xs"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#B5603C]" />
                    Details
                  </Link>
                </div>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4F5E3F]">
                    Why This Fits You
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#2E2A25]">
                    {rec.reasons.map((reason) => (
                      <li key={reason} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D8F69]" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                    Required Skills
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {rec.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-[#EADFCB] bg-[#FAF6EE] px-2.5 py-1 text-xs font-medium text-[#2E2A25]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                    Honest Challenges
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#6F675C]">
                    {rec.challenges.map((ch) => (
                      <li key={ch} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5603C]" />
                        <span>{ch}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                      Your Concrete First Step
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#2E2A25]">
                      {rec.first_step}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-sm text-[#6F675C]">
          Ready to inspect your skill gaps and build a month-by-month roadmap for your
          chosen career?
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/assessment?retake=1" className="btn-secondary text-sm">
            Retake Assessment
          </Link>
          <Link href="/skill-gap" className="btn-primary text-sm">
            Analyze Skill Gaps
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
