import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { recordStudyActivityStreak } from "@/lib/streak";
import type { SkillLevelEntry } from "@/types/database";

const UpdateSkillSchema = z.object({
  skillName: z.string().trim().min(1).max(80),
  level: z.number().int().min(0).max(5),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = UpdateSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid skill update" }, { status: 400 });
    }

    const { skillName, level } = parsed.data;

    const { data: profile } = await supabase
      .from("profiles")
      .select("current_skills")
      .eq("id", user.id)
      .maybeSingle();

    const existing = ((profile?.current_skills as SkillLevelEntry[]) ?? []).filter(
      (s) => s.name.toLowerCase() !== skillName.toLowerCase()
    );

    const updated = level > 0 ? [...existing, { name: skillName, level }] : existing;

    const { error } = await supabase
      .from("profiles")
      .update({ current_skills: updated })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Unable to update skill proficiency." },
        { status: 500 }
      );
    }

    await recordStudyActivityStreak(supabase, user.id);

    return NextResponse.json({ current_skills: updated });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error updating skill." },
      { status: 500 }
    );
  }
}
