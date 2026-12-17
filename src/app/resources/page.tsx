import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { ResourcesView } from "@/components/ResourcesView";
import type { CareerRecord, ResourceRecord } from "@/types/database";

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string }>;
}) {
  const params = await searchParams;
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/resources");

  const [{ data: resourcesData }, { data: chosenCareerData }] =
    await Promise.all([
      supabase
        .from("resources")
        .select("*")
        .order("skill_name", { ascending: true })
        .order("title", { ascending: true }),
      profile?.chosen_career_id
        ? supabase
            .from("careers")
            .select("*")
            .eq("id", profile.chosen_career_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const resources = (resourcesData ?? []) as ResourceRecord[];
  const chosenCareer = chosenCareerData as CareerRecord | null;

  const userSkills = profile?.current_skills ?? [];
  const gapSkills = chosenCareer
    ? chosenCareer.required_skills
        .filter((req) => {
          const cur =
            userSkills.find(
              (s) => s.name.toLowerCase() === req.skill_name.toLowerCase()
            )?.level ?? 0;
          return cur < req.target_level;
        })
        .map((r) => r.skill_name)
    : [];

  const initialSkill =
    params.skill && resources.some((r) => r.skill_name === params.skill)
      ? params.skill
      : "all";

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Curated Database
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Verified Learning Resources
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Every link below comes directly from our curated learning catalog — never
          AI-invented URLs.
        </p>

        <div className="mt-6">
          <ResourcesView
            resources={resources}
            gapSkills={gapSkills}
            initialSkillFilter={initialSkill}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
