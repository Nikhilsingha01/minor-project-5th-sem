import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const OnboardingSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  education_level: z.string().trim().min(2).max(80),
  branch: z.string().trim().min(2).max(120),
  graduation_year: z.number().int().min(1990).max(2035),
  current_skills: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        level: z.number().int().min(1).max(5),
      })
    )
    .max(40),
  interests: z.array(z.string().trim().min(1).max(60)).min(1, "Select at least one interest").max(20),
  preferred_work_style: z.string().trim().min(2).max(120),
  career_goals: z.string().trim().min(5, "Share a short career goal").max(600),
  weekly_study_hours: z.number().int().min(1).max(60),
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
    const parsed = OnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid onboarding data" },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    const [{ error: profileErr }, { error: userErr }] = await Promise.all([
      supabase
        .from("profiles")
        .upsert({
          id: user.id,
          full_name: payload.full_name,
          education_level: payload.education_level,
          branch: payload.branch,
          graduation_year: payload.graduation_year,
          current_skills: payload.current_skills,
          interests: payload.interests,
          preferred_work_style: payload.preferred_work_style,
          career_goals: payload.career_goals,
          weekly_study_hours: payload.weekly_study_hours,
          onboarding_completed: true,
        })
        .eq("id", user.id),
      supabase
        .from("users")
        .update({ full_name: payload.full_name })
        .eq("id", user.id),
    ]);

    if (profileErr || userErr) {
      return NextResponse.json(
        { error: "Failed to save onboarding details." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error saving onboarding details." },
      { status: 500 }
    );
  }
}
