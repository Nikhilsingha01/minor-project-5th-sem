import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateStructuredJSON } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import { InterviewQuestionsResponseSchema } from "@/lib/ai/schemas";
import type { CareerRecord } from "@/types/database";

const StartInterviewSchema = z.object({
  careerSlug: z.string().min(1),
  difficulty: z.enum(["fresher", "internship", "junior"]).default("fresher"),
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
    const parsed = StartInterviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid mock interview setup." },
        { status: 400 }
      );
    }

    const { data: careerData } = await supabase
      .from("careers")
      .select("*")
      .eq("slug", parsed.data.careerSlug)
      .eq("is_published", true)
      .maybeSingle();

    if (!careerData) {
      return NextResponse.json({ error: "Career not found." }, { status: 404 });
    }

    const career = careerData as CareerRecord;

    const rate = await checkAndRecordAiRateLimit(user.id, "interview_start", 20);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI limit reached. Try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    const aiQuestions = await generateStructuredJSON({
      systemInstruction:
        "You are a structured hiring panelist designing a 5-question mock interview for a student or fresher. " +
        "Include a balanced mix of technical/domain, behavioral, and practical scenario questions matched to the target role and difficulty level. " +
        "Give each question a short unique id like 'q1', 'q2', 'q3', 'q4', 'q5'.",
      prompt: JSON.stringify({
        role_title: career.title,
        difficulty: parsed.data.difficulty,
        required_skills: career.required_skills,
        day_to_day: career.day_to_day,
      }),
      schema: InterviewQuestionsResponseSchema,
      temperature: 0.45,
    });

    const { data: interview, error: dbErr } = await supabase
      .from("interviews")
      .insert({
        user_id: user.id,
        career_id: career.id,
        role_title: career.title,
        difficulty: parsed.data.difficulty,
        questions: aiQuestions.questions,
        answers: [],
        status: "in_progress",
      })
      .select("*")
      .single();

    if (dbErr || !interview) {
      return NextResponse.json(
        { error: "Unable to create mock interview session." },
        { status: 500 }
      );
    }

    return NextResponse.json({ interview });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to start mock interview.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
