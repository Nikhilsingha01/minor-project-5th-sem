import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { SkillGapView } from "@/components/SkillGapView";
import type { CareerRecord } from "@/types/database";

export default async function SkillGapPage({
  searchParams,
}: {
  searchParams: Promise<{ career?: string }>;
}) {
  const params = await searchParams;
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/skill-gap");

  const { data: careersData } = await supabase
    .from("careers")
    .select("*")
    .eq("is_published", true)
    .order("title", { ascending: true });

  const careers = (careersData ?? []) as CareerRecord[];
  const chosenCareer = careers.find((c) => c.id === profile?.chosen_career_id);
  const requestedCareer = params.career
    ? careers.find((c) => c.slug === params.career)
    : undefined;

  const initialSlug =
    requestedCareer?.slug ||
    chosenCareer?.slug ||
    careers[0]?.slug ||
    "software-developer";

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Skill Diagnostics
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Skill Gap Analysis
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Compare your current proficiency against role requirements and focus on
          the highest-impact gaps first.
        </p>

        <div className="mt-6">
          <SkillGapView
            careers={careers}
            initialCareerSlug={initialSlug}
            initialSkills={profile?.current_skills ?? []}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
