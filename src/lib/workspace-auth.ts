import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ProfileRecord, UserRecord } from "@/types/database";

export async function requireWorkspaceContext(redirectPath = "/dashboard") {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(redirectPath)}`);
  }

  const [{ data: userRow }, { data: profile }] = await Promise.all([
    supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);

  return {
    supabase,
    user,
    userRow: (userRow as UserRecord | null) ?? null,
    profile: (profile as ProfileRecord | null) ?? null,
    isAdmin: (userRow as UserRecord | null)?.role === "admin",
  };
}
