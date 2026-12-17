import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { RecommendationsView } from "@/components/RecommendationsView";
import type { AssessmentRecord } from "@/types/database";

export default async function RecommendationsPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/recommendations");

  const [{ data: assessmentData }, { data: chosenCareer }] = await Promise.all([
    supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    profile?.chosen_career_id
      ? supabase
          .from("careers")
          .select("slug")
          .eq("id", profile.chosen_career_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const assessment = assessmentData as AssessmentRecord | null;

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Step 3 · Career Matches
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Your Top 5 Career Recommendations
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Personalized career guidance based on your profile, aptitude, interests,
          and work personality.
        </p>

        <div className="mt-6">
          {!assessment || !assessment.recommendations?.length ? (
            <div className="card-surface p-10 text-center">
              <ClipboardCheck className="mx-auto h-10 w-10 text-[#B5603C]" />
              <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2E2A25]">
                Complete your career assessment first
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#6F675C]">
                Once you answer the 15 aptitude, interest, and personality questions,
                Gemini will evaluate your top 5 career matches here.
              </p>
              <Link href="/assessment" className="btn-primary mt-6 text-sm">
                Take Career Assessment
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <RecommendationsView
              recommendations={assessment.recommendations}
              chosenCareerSlug={(chosenCareer?.slug as string | undefined) ?? null}
              disclaimer={assessment.ai_disclaimer}
            />
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
