import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { SettingsView } from "@/components/SettingsView";

export default async function SettingsPage() {
  const { user, profile, isAdmin } =
    await requireWorkspaceContext("/settings");

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          Account Preferences
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          Profile & Settings
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Update your academic profile, weekly study budget, retake your
          assessment, or permanently delete your account.
        </p>

        <div className="mt-6">
          <SettingsView profile={profile} email={user.email || ""} />
        </div>
      </div>
    </WorkspaceShell>
  );
}
