import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { recordStudyActivityStreak } from "@/lib/streak";

const ToggleTaskSchema = z.object({
  is_completed: z.boolean(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = ToggleTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid task update" }, { status: 400 });
    }

    const { is_completed } = parsed.data;
    const { data, error } = await supabase
      .from("tasks")
      .update({
        is_completed,
        completed_at: is_completed ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (is_completed) {
      await recordStudyActivityStreak(supabase, user.id);
    }

    return NextResponse.json({ task: data });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error updating task." },
      { status: 500 }
    );
  }
}
