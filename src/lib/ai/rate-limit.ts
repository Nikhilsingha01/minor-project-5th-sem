import { createClient } from "@/lib/supabase/server";

const WINDOW_MINUTES = 60;
const DEFAULT_MAX_REQUESTS_PER_HOUR = 30;

export async function checkAndRecordAiRateLimit(
  userId: string,
  endpoint: string,
  maxPerHour = DEFAULT_MAX_REQUESTS_PER_HOUR
): Promise<{ allowed: boolean; remaining: number; resetMinutes: number }> {
  const supabase = await createClient();
  const windowStart = new Date(
    Date.now() - WINDOW_MINUTES * 60 * 1000
  ).toISOString();

  const { count, error: countError } = await supabase
    .from("ai_rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", windowStart);

  if (countError) {
    throw new Error("Unable to verify AI rate limit status.");
  }

  const used = count ?? 0;
  if (used >= maxPerHour) {
    return {
      allowed: false,
      remaining: 0,
      resetMinutes: WINDOW_MINUTES,
    };
  }

  const { error: insertError } = await supabase.from("ai_rate_limits").insert({
    user_id: userId,
    endpoint,
  });

  if (insertError) {
    throw new Error("Unable to record AI usage.");
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxPerHour - used - 1),
    resetMinutes: WINDOW_MINUTES,
  };
}
