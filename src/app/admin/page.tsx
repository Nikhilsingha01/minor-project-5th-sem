import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { AdminPanelView } from "@/components/AdminPanelView";
import type {
  AssessmentQuestionRecord,
  CareerRecord,
  ResourceRecord,
  SkillRecord,
} from "@/types/database";

export default async function AdminPage() {
  const { supabase, user, isAdmin } = await requireWorkspaceContext("/admin");

  if (!isAdmin) {
    return (
      <WorkspaceShell userEmail={user.email} isAdmin={false}>
        <div className="card-surface max-w-xl p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#B5603C]" />
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2E2A25]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#6F675C]">
            This area is restricted to administrators managing the career catalog,
            skills, assessment questions, and learning resources.
          </p>
          <Link href="/dashboard" className="btn-primary mt-6 text-sm">
            Return to Dashboard
          </Link>
        </div>
      </WorkspaceShell>
    );
  }

  const [
    { count: usersCount },
    { count: assessmentsCount },
    { count: roadmapsCount },
    { count: resumesCount },
    { count: interviewsCount },
    { count: chatsCount },
    { count: aiRequestsCount },
    { data: careersData },
    { data: skillsData },
    { data: questionsData },
    { data: resourcesData },
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase
      .from("assessments")
      .select("*", { count: "exact", head: true })
      .eq("status", "completed"),
    supabase.from("roadmaps").select("*", { count: "exact", head: true }),
    supabase.from("resumes").select("*", { count: "exact", head: true }),
    supabase.from("interviews").select("*", { count: "exact", head: true }),
    supabase.from("chats").select("*", { count: "exact", head: true }),
    supabase.from("ai_rate_limits").select("*", { count: "exact", head: true }),
    supabase.from("careers").select("*").order("title", { ascending: true }),
    supabase.from("skills").select("*").order("name", { ascending: true }),
    supabase
      .from("assessment_questions")
      .select("*")
      .order("order_index", { ascending: true }),
    supabase.from("resources").select("*").order("skill_name", { ascending: true }),
  ]);

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={true}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Administration
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Catalog & Usage Admin Panel
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Manage careers, skills, assessment questions, curated resources, and monitor
          platform usage.
        </p>

        <div className="mt-6">
          <AdminPanelView
            stats={{
              usersCount: usersCount ?? 0,
              assessmentsCount: assessmentsCount ?? 0,
              roadmapsCount: roadmapsCount ?? 0,
              resumesCount: resumesCount ?? 0,
              interviewsCount: interviewsCount ?? 0,
              chatsCount: chatsCount ?? 0,
              aiRequestsCount: aiRequestsCount ?? 0,
            }}
            careers={(careersData ?? []) as CareerRecord[]}
            skills={(skillsData ?? []) as SkillRecord[]}
            questions={(questionsData ?? []) as AssessmentQuestionRecord[]}
            resources={(resourcesData ?? []) as ResourceRecord[]}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
