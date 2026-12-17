import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { RoadmapView } from "@/components/RoadmapView";
import type { CareerRecord, RoadmapRecord, TaskRecord } from "@/types/database";

export default async function RoadmapPage({
  searchParams,
}: {
  searchParams: Promise<{ career?: string }>;
}) {
  const params = await searchParams;
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/roadmap");

  const [{ data: careersData }, { data: roadmapData }] = await Promise.all([
    supabase
      .from("careers")
      .select("*")
      .eq("is_published", true)
      .order("title", { ascending: true }),
    supabase
      .from("roadmaps")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const careers = (careersData ?? []) as CareerRecord[];
  const activeRoadmap = (roadmapData as RoadmapRecord | null) ?? null;

  let tasks: TaskRecord[] = [];
  if (activeRoadmap) {
    const { data: tasksData } = await supabase
      .from("tasks")
      .select("*")
      .eq("roadmap_id", activeRoadmap.id)
      .order("month_number", { ascending: true })
      .order("order_index", { ascending: true });
    tasks = (tasksData ?? []) as TaskRecord[];
  }

  const chosenCareer = careers.find((c) => c.id === profile?.chosen_career_id);
  const requestedCareer = params.career
    ? careers.find((c) => c.slug === params.career)
    : undefined;
  const roadmapCareer = activeRoadmap?.career_id
    ? careers.find((c) => c.id === activeRoadmap.career_id)
    : undefined;

  const initialSlug =
    requestedCareer?.slug ||
    chosenCareer?.slug ||
    roadmapCareer?.slug ||
    careers[0]?.slug ||
    "software-developer";

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Execution Plan
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Personalized Study Roadmap
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          A month-by-month execution plan of tasks, projects, and milestones tailored
          to your weekly study hours.
        </p>

        <div className="mt-6">
          <RoadmapView
            careers={careers}
            initialCareerSlug={initialSlug}
            weeklyHours={profile?.weekly_study_hours ?? 10}
            initialRoadmap={activeRoadmap}
            initialTasks={tasks}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
