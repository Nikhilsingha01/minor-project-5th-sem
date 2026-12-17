import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const SettingsUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  education_level: z.string().trim().min(2).max(80),
  branch: z.string().trim().min(2).max(120),
  graduation_year: z.number().int().min(1990).max(2035),
  weekly_study_hours: z.number().int().min(1).max(60),
  preferred_work_style: z.string().trim().min(2).max(120),
  career_goals: z.string().trim().min(2).max(600),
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
    const parsed = SettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings values" },
        { status: 400 }
      );
    }

    const p = parsed.data;
    const [{ error: profErr }, { error: userErr }] = await Promise.all([
      supabase
        .from("profiles")
        .update({
          full_name: p.full_name,
          education_level: p.education_level,
          branch: p.branch,
          graduation_year: p.graduation_year,
          weekly_study_hours: p.weekly_study_hours,
          preferred_work_style: p.preferred_work_style,
          career_goals: p.career_goals,
        })
        .eq("id", user.id),
      supabase
        .from("users")
        .update({ full_name: p.full_name })
        .eq("id", user.id),
    ]);

    if (profErr || userErr) {
      return NextResponse.json(
        { error: "Unable to save settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error updating settings." },
      { status: 500 }
    );
  }
}
