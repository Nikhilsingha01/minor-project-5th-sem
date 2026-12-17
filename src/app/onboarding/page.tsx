import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import type { SkillRecord } from "@/types/database";

export default async function OnboardingPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/onboarding");

  const { data: skillsData } = await supabase
    .from("skills")
    .select("*")
    .order("name", { ascending: true });

  const availableSkills = (skillsData ?? []) as SkillRecord[];
  const defaultName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    "";

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Step 1 · Profile Setup
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Tell us about your background
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Your education, skills, interests, and weekly study hours guide every
          recommendation and roadmap.
        </p>

        <div className="mt-6">
          <OnboardingWizard
            initialProfile={profile}
            availableSkills={availableSkills}
            defaultName={defaultName}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
