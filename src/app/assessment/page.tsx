import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { AssessmentRunner } from "@/components/AssessmentRunner";
import type { AssessmentQuestionRecord, AssessmentRecord } from "@/types/database";

export default async function AssessmentPage({
  searchParams,
}: {
  searchParams: Promise<{ retake?: string }>;
}) {
  const params = await searchParams;
  const isRetake = params.retake === "1";
  const { supabase, user, isAdmin } =
    await requireWorkspaceContext("/assessment");

  const [{ data: questionsData }, { data: assessmentsData }] = await Promise.all([
    supabase
      .from("assessment_questions")
      .select("*")
      .eq("is_active", true)
      .order("order_index", { ascending: true }),
    supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const questions = (questionsData ?? []) as AssessmentQuestionRecord[];
  const assessments = (assessmentsData ?? []) as AssessmentRecord[];
  const inProgress = assessments.find((a) => a.status === "in_progress");
  const hasCompleted = assessments.some((a) => a.status === "completed");

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Step 2 · Career Assessment
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Aptitude, Interest & Personality Check
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Answer {questions.length} quick questions. Your selections are saved
          automatically after every answer.
        </p>

        <div className="mt-6">
          <AssessmentRunner
            questions={questions}
            initialAssessmentId={isRetake ? null : inProgress?.id ?? null}
            initialAnswers={isRetake ? {} : inProgress?.answers ?? {}}
            hasCompletedAssessment={hasCompleted}
            isRetake={isRetake}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
