import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const CreateChatSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data } = await supabase
    .from("chats")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return NextResponse.json({ chats: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = CreateChatSchema.safeParse(body);
  const title = parsed.success && parsed.data.title ? parsed.data.title : "New Mentor Session";

  const { data, error } = await supabase
    .from("chats")
    .insert({
      user_id: user.id,
      title,
      messages: [],
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to create chat." }, { status: 500 });
  }

  return NextResponse.json({ chat: data });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
  }

  await supabase.from("chats").delete().eq("id", id).eq("user_id", user.id);
  return NextResponse.json({ success: true });
}
