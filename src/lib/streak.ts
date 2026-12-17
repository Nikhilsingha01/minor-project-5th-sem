import type { SupabaseClient } from "@supabase/supabase-js";

export async function recordStudyActivityStreak(
  supabase: SupabaseClient,
  userId: string
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("streak_count, last_active_date")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) return;

  const todayStr = new Date().toISOString().slice(0, 10);
  const lastDate = profile.last_active_date as string | null;

  if (lastDate === todayStr) {
    return;
  }

  let nextStreak = 1;
  if (lastDate) {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);
    if (lastDate === yesterdayStr) {
      nextStreak = (profile.streak_count ?? 0) + 1;
    }
  }

  await supabase
    .from("profiles")
    .update({
      streak_count: nextStreak,
      last_active_date: todayStr,
    })
    .eq("id", userId);
}
