import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { ResumeAnalyzerView } from "@/components/ResumeAnalyzerView";
import type { CareerRecord, ResumeRecord } from "@/types/database";

export default async function ResumePage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/resume");

  const [{ data: careersData }, { data: resumesData }] = await Promise.all([
    supabase
      .from("careers")
      .select("*")
      .eq("is_published", true)
      .order("title", { ascending: true }),
    supabase
      .from("resumes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const careers = (careersData ?? []) as CareerRecord[];
  const resumes = (resumesData ?? []) as ResumeRecord[];
  const chosenCareer = careers.find((c) => c.id === profile?.chosen_career_id);

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Application Review
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          ATS Resume Analyzer
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Upload your resume PDF to get an ATS alignment score, missing role
          keywords, and line-by-line improvement suggestions.
        </p>

        <div className="mt-6">
          <ResumeAnalyzerView
            careers={careers}
            initialCareerSlug={
              chosenCareer?.slug || careers[0]?.slug || "software-developer"
            }
            initialHistory={resumes}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
