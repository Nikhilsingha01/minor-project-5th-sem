import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, error: "Unauthorized", status: 401 as const };

  const { data: userRow } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (userRow?.role !== "admin") {
    return { supabase, error: "Forbidden: admin role required", status: 403 as const };
  }

  return { supabase, error: null, status: 200 as const };
}

const CreateCareerSchema = z.object({
  entity: z.literal("career"),
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  field_type: z.enum(["tech", "non-tech", "hybrid"]),
  summary: z.string().trim().min(10).max(500),
  required_skills: z
    .array(
      z.object({
        skill_name: z.string().trim().min(1),
        target_level: z.number().int().min(1).max(5),
        importance: z.enum(["core", "important", "nice-to-have"]),
      })
    )
    .min(1),
  entry_salary_range: z.string().trim().max(160).optional(),
  growth_outlook: z.string().trim().max(160).optional(),
  market_data_source: z.string().trim().max(160).optional(),
  market_data_date: z.string().trim().max(80).optional(),
});

const CreateSkillSchema = z.object({
  entity: z.literal("skill"),
  name: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).optional(),
});

const CreateQuestionSchema = z.object({
  entity: z.literal("question"),
  dimension: z.enum(["aptitude", "interest", "personality"]),
  prompt: z.string().trim().min(8).max(400),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(2),
        trait: z.string().min(2),
        weight: z.number().int().min(1).max(5),
      })
    )
    .min(2),
});

const CreateResourceSchema = z.object({
  entity: z.literal("resource"),
  skill_name: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(140),
  provider: z.string().trim().min(2).max(100),
  url: z.string().url(),
  resource_type: z.enum([
    "course",
    "article",
    "video",
    "book",
    "practice",
    "documentation",
  ]),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  is_free: z.boolean().default(true),
  estimated_hours: z.number().int().min(1).max(200).optional(),
  description: z.string().trim().max(300).optional(),
});

const CreateCatalogSchema = z.discriminatedUnion("entity", [
  CreateCareerSchema,
  CreateSkillSchema,
  CreateQuestionSchema,
  CreateResourceSchema,
]);

export async function POST(request: Request) {
  const { supabase, error, status } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const body = await request.json();
  const parsed = CreateCatalogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.entity === "career") {
    const { data: row, error: dbErr } = await supabase
      .from("careers")
      .insert({
        title: data.title,
        slug: data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
        category: data.category,
        field_type: data.field_type,
        summary: data.summary,
        required_skills: data.required_skills,
        entry_salary_range: data.entry_salary_range || null,
        growth_outlook: data.growth_outlook || null,
        market_data_source: data.market_data_source || null,
        market_data_date: data.market_data_date || null,
        is_published: true,
      })
      .select("*")
      .single();
    if (dbErr) {
      return NextResponse.json({ error: dbErr.message }, { status: 400 });
    }
    return NextResponse.json({ item: row });
  }

  if (data.entity === "skill") {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data: row, error: dbErr } = await supabase
      .from("skills")
      .insert({
        name: data.name,
        slug,
        category: data.category,
        description: data.description || null,
      })
      .select("*")
      .single();
    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
    return NextResponse.json({ item: row });
  }

  if (data.entity === "question") {
    const { data: row, error: dbErr } = await supabase
      .from("assessment_questions")
      .insert({
        dimension: data.dimension,
        prompt: data.prompt,
        options: data.options,
        order_index: 99,
        is_active: true,
      })
      .select("*")
      .single();
    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
    return NextResponse.json({ item: row });
  }

  const { data: row, error: dbErr } = await supabase
    .from("resources")
    .insert({
      skill_name: data.skill_name,
      title: data.title,
      provider: data.provider,
      url: data.url,
      resource_type: data.resource_type,
      level: data.level,
      is_free: data.is_free,
      estimated_hours: data.estimated_hours ?? null,
      description: data.description || null,
    })
    .select("*")
    .single();
  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ item: row });
}

export async function PATCH(request: Request) {
  const { supabase, error, status } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const body = await request.json();
  const parsed = z
    .object({
      entity: z.enum(["career", "question"]),
      id: z.string().uuid(),
      flag: z.boolean(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  if (parsed.data.entity === "career") {
    const { error: dbErr } = await supabase
      .from("careers")
      .update({ is_published: parsed.data.flag })
      .eq("id", parsed.data.id);
    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  } else {
    const { error: dbErr } = await supabase
      .from("assessment_questions")
      .update({ is_active: parsed.data.flag })
      .eq("id", parsed.data.id);
    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const { supabase, error, status } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status });

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity");
  const id = searchParams.get("id");

  if (!entity || !id) {
    return NextResponse.json({ error: "Entity and ID required" }, { status: 400 });
  }

  const tableMap: Record<string, string> = {
    career: "careers",
    skill: "skills",
    question: "assessment_questions",
    resource: "resources",
  };
  const table = tableMap[entity];
  if (!table) {
    return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });
  }

  const { error: dbErr } = await supabase.from(table).delete().eq("id", id);
  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
