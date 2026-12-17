import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const ChooseCareerSchema = z.object({
  careerSlug: z.string().min(1),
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
    const parsed = ChooseCareerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid career selection" }, { status: 400 });
    }

    const { data: career } = await supabase
      .from("careers")
      .select("id, title, slug")
      .eq("slug", parsed.data.careerSlug)
      .maybeSingle();

    if (!career) {
      return NextResponse.json({ error: "Career not found" }, { status: 404 });
    }

    const { error } = await supabase
      .from("profiles")
      .update({ chosen_career_id: career.id })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Unable to update target career." },
        { status: 500 }
      );
    }

    return NextResponse.json({ career });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error updating target career." },
      { status: 500 }
    );
  }
}
