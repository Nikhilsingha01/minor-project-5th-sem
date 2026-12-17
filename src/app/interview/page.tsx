import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { MockInterviewView } from "@/components/MockInterviewView";
import type { CareerRecord, InterviewRecord } from "@/types/database";

export default async function InterviewPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/interview");

  const [{ data: careersData }, { data: interviewsData }] = await Promise.all([
    supabase
      .from("careers")
      .select("*")
      .eq("is_published", true)
      .order("title", { ascending: true }),
    supabase
      .from("interviews")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const careers = (careersData ?? []) as CareerRecord[];
  const interviews = (interviewsData ?? []) as InterviewRecord[];
  const chosenCareer = careers.find((c) => c.id === profile?.chosen_career_id);

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Interview Prep
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          AI Mock Interview Studio
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Rehearse role-specific technical and behavioral questions, get honest
          scores, and review your past sessions.
        </p>

        <div className="mt-6">
          <MockInterviewView
            careers={careers}
            initialCareerSlug={
              chosenCareer?.slug || careers[0]?.slug || "software-developer"
            }
            initialHistory={interviews}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
