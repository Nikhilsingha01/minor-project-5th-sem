import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateStructuredJSON } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import { CareerRecommendationsResponseSchema } from "@/lib/ai/schemas";
import { recordStudyActivityStreak } from "@/lib/streak";
import type {
  AssessmentQuestionRecord,
  CareerRecord,
  ProfileRecord,
} from "@/types/database";

const SubmitSchema = z.object({
  assessmentId: z.string().uuid().optional().nullable(),
  answers: z.record(z.string(), z.string()),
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
    const parsed = SubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid assessment submission" }, { status: 400 });
    }

    const [{ data: questionsData }, { data: careersData }, { data: profileData }] =
      await Promise.all([
        supabase
          .from("assessment_questions")
          .select("*")
          .eq("is_active", true)
          .order("order_index", { ascending: true }),
        supabase
          .from("careers")
          .select("id, slug, title, category, field_type, summary, required_skills")
          .eq("is_published", true),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      ]);

    const questions = (questionsData ?? []) as AssessmentQuestionRecord[];
    const careers = (careersData ?? []) as Pick<
      CareerRecord,
      "id" | "slug" | "title" | "category" | "field_type" | "summary" | "required_skills"
    >[];
    const profile = profileData as ProfileRecord | null;

    if (questions.length === 0 || careers.length < 5) {
      return NextResponse.json(
        { error: "Assessment catalog is not ready. Please contact support." },
        { status: 500 }
      );
    }

    const answers = parsed.data.answers;
    const unanswered = questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      return NextResponse.json(
        {
          error: `Please answer all ${questions.length} questions before submitting (${unanswered.length} remaining).`,
        },
        { status: 400 }
      );
    }

    const rate = await checkAndRecordAiRateLimit(
      user.id,
      "assessment_recommendations",
      25
    );
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI request limit reached. Please try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    // Score aptitude, interest, and personality deterministically
    const aptitudeScores: Record<string, number> = {};
    const interestScores: Record<string, number> = {};
    const personalityTraits: Record<string, number> = {};

    for (const q of questions) {
      const selectedId = answers[q.id];
      const opt = q.options.find((o) => o.id === selectedId);
      if (!opt) continue;
      if (q.dimension === "aptitude") {
        aptitudeScores[opt.trait] = (aptitudeScores[opt.trait] ?? 0) + opt.weight;
      } else if (q.dimension === "interest") {
        interestScores[opt.trait] = (interestScores[opt.trait] ?? 0) + opt.weight;
      } else {
        personalityTraits[opt.trait] = (personalityTraits[opt.trait] ?? 0) + opt.weight;
      }
    }

    const careerCatalogSummary = careers.map((c) => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
      field_type: c.field_type,
      core_skills: c.required_skills.map((s) => s.skill_name),
    }));

    const aiResult = await generateStructuredJSON({
      systemInstruction:
        "You are an objective career guidance counselor for students and freshers. " +
        "Recommend the top 5 best-fitting careers strictly from the provided career_catalog list using their exact career_slug and career_title. " +
        "Base match_score (35-99) and reasons honestly on the student's profile, aptitude scores, interest scores, and personality traits. " +
        "Do NOT invent any salary figures, job market percentages, or external URLs. Label challenges honestly and give one concrete, immediate first step per career.",
      prompt: JSON.stringify({
        student_profile: {
          education_level: profile?.education_level ?? "Not specified",
          branch: profile?.branch ?? "Not specified",
          graduation_year: profile?.graduation_year ?? null,
          current_skills: profile?.current_skills ?? [],
          interests: profile?.interests ?? [],
          preferred_work_style: profile?.preferred_work_style ?? "Not specified",
          career_goals: profile?.career_goals ?? "Not specified",
          weekly_study_hours: profile?.weekly_study_hours ?? 10,
        },
        assessment_scores: {
          aptitude: aptitudeScores,
          interests: interestScores,
          personality: personalityTraits,
        },
        career_catalog: careerCatalogSummary,
      }),
      schema: CareerRecommendationsResponseSchema,
      temperature: 0.35,
    });

    const careerBySlug = new Map(careers.map((c) => [c.slug, c]));
    const normalizedRecommendations = aiResult.recommendations.slice(0, 5).map((rec) => {
      const matched = careerBySlug.get(rec.career_slug);
      return {
        ...rec,
        career_slug: matched?.slug ?? rec.career_slug,
        career_title: matched?.title ?? rec.career_title,
      };
    });

    let savedId = parsed.data.assessmentId ?? null;
    const disclaimer =
      "AI-assisted career guidance — match scores and recommendations help you explore fit, not guarantee employment or career outcomes.";

    if (savedId) {
      const { data: updated, error: updateErr } = await supabase
        .from("assessments")
        .update({
          status: "completed",
          answers,
          aptitude_scores: aptitudeScores,
          interest_scores: interestScores,
          personality_traits: personalityTraits,
          recommendations: normalizedRecommendations,
          ai_disclaimer: disclaimer,
          completed_at: new Date().toISOString(),
        })
        .eq("id", savedId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (updateErr || !updated) {
        savedId = null;
      }
    }

    if (!savedId) {
      const { data: inserted, error: insertErr } = await supabase
        .from("assessments")
        .insert({
          user_id: user.id,
          status: "completed",
          answers,
          aptitude_scores: aptitudeScores,
          interest_scores: interestScores,
          personality_traits: personalityTraits,
          recommendations: normalizedRecommendations,
          ai_disclaimer: disclaimer,
          completed_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertErr) {
        return NextResponse.json(
          { error: "Failed to save assessment results." },
          { status: 500 }
        );
      }
      savedId = inserted.id;
    }

    await recordStudyActivityStreak(supabase, user.id);

    return NextResponse.json({
      assessmentId: savedId,
      recommendations: normalizedRecommendations,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate recommendations.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
