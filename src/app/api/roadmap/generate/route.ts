import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateStructuredJSON } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import { RoadmapResponseSchema } from "@/lib/ai/schemas";
import { recordStudyActivityStreak } from "@/lib/streak";
import type { CareerRecord, ProfileRecord, SkillLevelEntry } from "@/types/database";

const GenerateRoadmapSchema = z.object({
  careerSlug: z.string().min(1),
  totalMonths: z.number().int().min(3).max(6).optional(),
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
    const parsed = GenerateRoadmapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid roadmap request" }, { status: 400 });
    }

    const [{ data: careerData }, { data: profileData }] = await Promise.all([
      supabase
        .from("careers")
        .select("*")
        .eq("slug", parsed.data.careerSlug)
        .eq("is_published", true)
        .maybeSingle(),
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    ]);

    if (!careerData) {
      return NextResponse.json({ error: "Career not found" }, { status: 404 });
    }

    const career = careerData as CareerRecord;
    const profile = profileData as ProfileRecord | null;
    const weeklyHours = profile?.weekly_study_hours ?? 10;
    const desiredMonths =
      parsed.data.totalMonths ?? (weeklyHours >= 18 ? 3 : weeklyHours >= 10 ? 4 : 6);

    const rate = await checkAndRecordAiRateLimit(user.id, "roadmap_generate", 20);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI request limit reached. Please try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    const currentSkills = (profile?.current_skills ?? []) as SkillLevelEntry[];
    const skillMap = new Map(
      currentSkills.map((s) => [s.name.toLowerCase(), s.level])
    );

    const skillGaps = career.required_skills.map((req) => {
      const current = skillMap.get(req.skill_name.toLowerCase()) ?? 0;
      return {
        skill_name: req.skill_name,
        current_level: current,
        target_level: req.target_level,
        gap: Math.max(0, req.target_level - current),
        importance: req.importance,
      };
    });

    const aiRoadmap = await generateStructuredJSON({
      systemInstruction:
        "You are a pragmatic career coach creating a realistic month-by-month learning and portfolio roadmap for a student or fresher. " +
        "Respect their weekly_study_hours strictly: each month has roughly 4 weeks, so the sum of estimated_hours in each month should fit comfortably within weekly_study_hours * 4. " +
        "Include concrete tasks, hands-on projects, and measurable milestones prioritized around their largest skill gaps. " +
        "Do NOT include external URLs or invent job guarantees.",
      prompt: JSON.stringify({
        target_career: career.title,
        career_summary: career.summary,
        weekly_study_hours: weeklyHours,
        requested_total_months: desiredMonths,
        student_background: {
          education_level: profile?.education_level ?? "Student",
          branch: profile?.branch ?? "General",
          career_goals: profile?.career_goals ?? "Job readiness",
        },
        skill_gaps: skillGaps,
      }),
      schema: RoadmapResponseSchema,
      temperature: 0.4,
    });

    // Deactivate previous roadmaps for this user
    await supabase
      .from("roadmaps")
      .update({ is_active: false })
      .eq("user_id", user.id);

    // Also update chosen career
    await supabase
      .from("profiles")
      .update({ chosen_career_id: career.id })
      .eq("id", user.id);

    const { data: roadmapRow, error: roadmapErr } = await supabase
      .from("roadmaps")
      .insert({
        user_id: user.id,
        career_id: career.id,
        career_title: career.title,
        weekly_hours: weeklyHours,
        total_months: aiRoadmap.months.length,
        overview: aiRoadmap.overview,
        skill_gap_snapshot: skillGaps,
        is_active: true,
      })
      .select("*")
      .single();

    if (roadmapErr || !roadmapRow) {
      return NextResponse.json(
        { error: "Failed to save generated roadmap." },
        { status: 500 }
      );
    }

    const taskRows = aiRoadmap.months.flatMap((month) =>
      month.items.map((item, idx) => ({
        roadmap_id: roadmapRow.id,
        user_id: user.id,
        month_number: month.month_number,
        month_theme: month.month_theme,
        task_type: item.task_type,
        title: item.title,
        description: item.description,
        estimated_hours: item.estimated_hours,
        skill_tag: item.skill_tag,
        is_completed: false,
        order_index: idx,
      }))
    );

    const { data: insertedTasks, error: tasksErr } = await supabase
      .from("tasks")
      .insert(taskRows)
      .select("*");

    if (tasksErr) {
      return NextResponse.json(
        { error: "Roadmap saved, but failed to store individual tasks." },
        { status: 500 }
      );
    }

    await recordStudyActivityStreak(supabase, user.id);

    return NextResponse.json({
      roadmap: roadmapRow,
      tasks: insertedTasks ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate roadmap.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
