import { requireWorkspaceContext } from "@/lib/workspace-auth";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { MentorChatView } from "@/components/MentorChatView";
import type { ChatRecord } from "@/types/database";

export default async function MentorPage() {
  const { supabase, user, profile, isAdmin } =
    await requireWorkspaceContext("/mentor");

  const [{ data: chatsData }, { data: chosenCareer }] = await Promise.all([
    supabase
      .from("chats")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    profile?.chosen_career_id
      ? supabase
          .from("careers")
          .select("title")
          .eq("id", profile.chosen_career_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const chats = (chatsData ?? []) as ChatRecord[];

  return (
    <WorkspaceShell userEmail={user.email} isAdmin={isAdmin}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
          1-on-1 Guidance
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
          AI Career Mentor
        </h1>
        <p className="mt-2 text-sm text-[#6F675C]">
          Streaming guidance grounded in your profile, chosen career, and active
          roadmap progress.
        </p>

        <div className="mt-6">
          <MentorChatView
            initialChats={chats}
            targetCareerTitle={(chosenCareer?.title as string | undefined) ?? null}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
