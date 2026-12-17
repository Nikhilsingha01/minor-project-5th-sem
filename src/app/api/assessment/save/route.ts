import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const SaveAssessmentSchema = z.object({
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
    const parsed = SaveAssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid answers payload" }, { status: 400 });
    }

    const { assessmentId, answers } = parsed.data;

    if (assessmentId) {
      const { data: updated, error } = await supabase
        .from("assessments")
        .update({ answers })
        .eq("id", assessmentId)
        .eq("user_id", user.id)
        .eq("status", "in_progress")
        .select("id")
        .maybeSingle();

      if (!error && updated) {
        return NextResponse.json({ assessmentId: updated.id });
      }
    }

    const { data: inserted, error: insertError } = await supabase
      .from("assessments")
      .insert({
        user_id: user.id,
        status: "in_progress",
        answers,
      })
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: "Unable to save assessment progress." },
        { status: 500 }
      );
    }

    return NextResponse.json({ assessmentId: inserted.id });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error saving assessment." },
      { status: 500 }
    );
  }
}
