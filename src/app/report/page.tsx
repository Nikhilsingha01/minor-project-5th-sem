import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { PdfReportView } from "@/components/PdfReportView";
import type {
  AssessmentRecord,
  CareerRecord,
  RoadmapRecord,
  TaskRecord,
} from "@/types/database";

export default async function ReportPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/report");

  const [
    { data: assessmentData },
    { data: roadmapData },
    { data: chosenCareerData },
  ] = await Promise.all([
    supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("roadmaps")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    profile?.chosen_career_id
      ? supabase
          .from("careers")
          .select("*")
          .eq("id", profile.chosen_career_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const assessment = assessmentData as AssessmentRecord | null;
  const roadmap = roadmapData as RoadmapRecord | null;
  const chosenCareer = chosenCareerData as CareerRecord | null;

  let tasks: TaskRecord[] = [];
  if (roadmap) {
    const { data: tasksData } = await supabase
      .from("tasks")
      .select("*")
      .eq("roadmap_id", roadmap.id)
      .order("month_number", { ascending: true })
      .order("order_index", { ascending: true });
    tasks = (tasksData ?? []) as TaskRecord[];
  }

  const studentName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Student";

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Export Summary
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Downloadable PDF Report
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Export your assessment insights, top 5 career matches, and study roadmap
          to review offline or share with mentors.
        </p>

        <div className="mt-6">
          <PdfReportView
            studentName={studentName}
            email={user.email || ""}
            profile={profile}
            assessment={assessment}
            chosenCareer={chosenCareer}
            roadmap={roadmap}
            tasks={tasks}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
