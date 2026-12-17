import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  FileDown,
  FileSearch,
  Flame,
  MessageSquare,
  Mic,
  Route,
  Sparkles,
} from "lucide-react";
import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { DashboardCharts } from "@/components/DashboardCharts";
import type {
  AssessmentRecord,
  CareerRecord,
  RoadmapRecord,
  TaskRecord,
} from "@/types/database";

export default async function DashboardPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/dashboard");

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
  const activeRoadmap = roadmapData as RoadmapRecord | null;
  const chosenCareer = chosenCareerData as CareerRecord | null;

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

  const displayName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Student";

  // Compute match score for chosen career or top recommendation
  const topRecommendation = assessment?.recommendations?.[0];
  const matchedRec = chosenCareer
    ? assessment?.recommendations?.find(
        (r) => r.career_slug === chosenCareer.slug
      ) ?? topRecommendation
    : topRecommendation;
  const matchScore = matchedRec?.match_score ?? null;

  // Roadmap progress
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.is_completed).length;
  const roadmapPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Skills on target / proficient (>= 3 or matching chosen career targets)
  const skillsList = profile?.current_skills ?? [];
  const skillsImprovedCount = chosenCareer
    ? chosenCareer.required_skills.filter((req) => {
        const cur =
          skillsList.find(
            (s) => s.name.toLowerCase() === req.skill_name.toLowerCase()
          )?.level ?? 0;
        return cur >= req.target_level;
      }).length
    : skillsList.filter((s) => s.level >= 3).length;

  // Monthly chart aggregation
  const monthBuckets = new Map<
    number,
    { month: string; completed: number; remaining: number }
  >();
  for (const t of tasks) {
    const entry = monthBuckets.get(t.month_number) ?? {
      month: `M${t.month_number}`,
      completed: 0,
      remaining: 0,
    };
    if (t.is_completed) entry.completed += 1;
    else entry.remaining += 1;
    monthBuckets.set(t.month_number, entry);
  }
  const monthlyData = Array.from(monthBuckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, v]) => v);

  const nextActions = tasks.filter((t) => !t.is_completed).slice(0, 3);

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#EADFCB] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
              Student Dashboard
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
              Welcome, {displayName}
            </h1>
            <p className="mt-1.5 text-sm text-[#6F675C]">
              {chosenCareer ? (
                <>
                  Active target:{" "}
                  <strong className="text-[#2E2A25]">{chosenCareer.title}</strong> ·{" "}
                  {profile?.weekly_study_hours ?? 10} hrs/wk
                </>
              ) : (
                <>
                  {profile?.weekly_study_hours ?? 10} hrs/wk study budget ·{" "}
                  {profile?.onboarding_completed
                    ? "Select your target career from Recommendations"
                    : "Complete onboarding to personalize your plan"}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {!profile?.onboarding_completed && (
              <Link href="/onboarding" className="btn-primary text-sm">
                Complete Onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link href="/report" className="btn-secondary text-sm">
              <FileDown className="h-4 w-4 text-[#B5603C]" />
              PDF Report
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#6F675C]">
              <span>Career Match Score</span>
              <Sparkles className="h-4 w-4 text-[#B5603C]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
              {matchScore !== null ? `${matchScore}%` : "—"}
            </p>
            <p className="mt-1 truncate text-xs text-[#6F675C]">
              {matchedRec?.career_title ?? "Take assessment to unlock"}
            </p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#6F675C]">
              <span>Roadmap Progress</span>
              <Route className="h-4 w-4 text-[#7D8F69]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
              {roadmapPct}%
            </p>
            <p className="mt-1 text-xs text-[#6F675C]">
              {totalTasks > 0
                ? `${completedTasks} of ${totalTasks} tasks done`
                : "No roadmap generated yet"}
            </p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#6F675C]">
              <span>Skills Ready</span>
              <Award className="h-4 w-4 text-[#7D8F69]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
              {skillsImprovedCount}
              {chosenCareer ? ` / ${chosenCareer.required_skills.length}` : ""}
            </p>
            <p className="mt-1 text-xs text-[#6F675C]">
              {chosenCareer
                ? "Target skills at required level"
                : "Skills at level 3+ proficiency"}
            </p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#6F675C]">
              <span>Study Streak</span>
              <Flame className="h-4 w-4 text-[#B5603C]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
              {profile?.streak_count ?? 0} day
              {(profile?.streak_count ?? 0) === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-xs text-[#6F675C]">
              Updated on tasks, skills & practice
            </p>
          </div>
        </div>

        {/* Charts + Next 3 Actions */}
        <DashboardCharts monthlyData={monthlyData} nextActions={nextActions} />

        {/* Quick Tools Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/skill-gap" className="card-interactive p-5">
            <BarChart3 className="h-5 w-5 text-[#7D8F69]" />
            <h3 className="mt-3 font-serif text-base font-semibold">
              Skill Gap Radar
            </h3>
            <p className="mt-1 text-xs text-[#6F675C]">
              Inspect current vs. target levels
            </p>
          </Link>

          <Link href="/resume" className="card-interactive p-5">
            <FileSearch className="h-5 w-5 text-[#B5603C]" />
            <h3 className="mt-3 font-serif text-base font-semibold">
              Resume Analyzer
            </h3>
            <p className="mt-1 text-xs text-[#6F675C]">
              Upload PDF for ATS score & line edits
            </p>
          </Link>

          <Link href="/interview" className="card-interactive p-5">
            <Mic className="h-5 w-5 text-[#7D8F69]" />
            <h3 className="mt-3 font-serif text-base font-semibold">
              Mock Interview
            </h3>
            <p className="mt-1 text-xs text-[#6F675C]">
              Practice role questions & get scored
            </p>
          </Link>

          <Link href="/mentor" className="card-interactive p-5">
            <MessageSquare className="h-5 w-5 text-[#B5603C]" />
            <h3 className="mt-3 font-serif text-base font-semibold">
              AI Mentor Chat
            </h3>
            <p className="mt-1 text-xs text-[#6F675C]">
              Ask context-aware career questions
            </p>
          </Link>
        </div>
      </div>
    </WorkspaceShell>
  );
}
