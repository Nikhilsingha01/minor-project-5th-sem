import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateStructuredJSON } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import { InterviewEvaluationResponseSchema } from "@/lib/ai/schemas";
import { recordStudyActivityStreak } from "@/lib/streak";
import type { InterviewQuestionItem } from "@/types/database";

const SubmitInterviewSchema = z.object({
  interviewId: z.string().uuid(),
  answers: z
    .array(
      z.object({
        question_id: z.string().min(1),
        user_answer: z.string().trim().min(1, "Please answer every question").max(4000),
      })
    )
    .min(1)
    .max(5),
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
    const parsed = SubmitInterviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid answers submitted." },
        { status: 400 }
      );
    }

    const { data: interview } = await supabase
      .from("interviews")
      .select("*")
      .eq("id", parsed.data.interviewId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!interview) {
      return NextResponse.json(
        { error: "Interview session not found." },
        { status: 404 }
      );
    }

    const rate = await checkAndRecordAiRateLimit(user.id, "interview_submit", 20);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI limit reached. Try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    const questions = (interview.questions ?? []) as InterviewQuestionItem[];
    const answerMap = new Map(
      parsed.data.answers.map((a) => [a.question_id, a.user_answer])
    );

    const qaPairs = questions.map((q) => ({
      question_id: q.id,
      question: q.question,
      category: q.category,
      focus_skill: q.focus_skill,
      user_answer: answerMap.get(q.id) ?? "",
    }));

    const aiEval = await generateStructuredJSON({
      systemInstruction:
        "You are an encouraging yet rigorous interview coach evaluating a fresher's typed mock interview answers. " +
        "Score each answer from 0 to 10 honestly based on clarity, structure (e.g., STAR for behavioral), and technical/domain accuracy. " +
        "Provide specific constructive feedback and one concrete improvement tip per answer, plus an overall_score (0-100) and overall_feedback.",
      prompt: JSON.stringify({
        role_title: interview.role_title,
        difficulty: interview.difficulty,
        qa_pairs: qaPairs,
      }),
      schema: InterviewEvaluationResponseSchema,
      temperature: 0.3,
    });

    const evalMap = new Map(
      aiEval.evaluations.map((e) => [e.question_id, e])
    );

    const storedEvaluations = qaPairs.map((pair) => {
      const ev = evalMap.get(pair.question_id);
      return {
        question_id: pair.question_id,
        question: pair.question,
        user_answer: pair.user_answer,
        score: ev?.score ?? 5,
        feedback: ev?.feedback ?? "Evaluated response.",
        improvement_tip:
          ev?.improvement_tip ?? "Add concrete examples from projects.",
      };
    });

    const { data: updated, error: updateErr } = await supabase
      .from("interviews")
      .update({
        answers: storedEvaluations,
        overall_score: aiEval.overall_score,
        overall_feedback: aiEval.overall_feedback,
        status: "completed",
        completed_at: new Date().toISOString(),
      })
      .eq("id", interview.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (updateErr) {
      return NextResponse.json(
        { error: "Failed to save interview evaluation." },
        { status: 500 }
      );
    }

    await recordStudyActivityStreak(supabase, user.id);

    return NextResponse.json({ interview: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to evaluate interview.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
