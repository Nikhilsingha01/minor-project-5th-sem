import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { streamMentorChat } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import type { ChatMessageItem, ProfileRecord, TaskRecord } from "@/types/database";

const ChatRequestSchema = z.object({
  chatId: z.string().uuid().optional().nullable(),
  message: z.string().trim().min(1, "Enter a message").max(3000),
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
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
        { status: 400 }
      );
    }

    const rate = await checkAndRecordAiRateLimit(user.id, "mentor_chat", 40);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI limit reached. Try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    // Load or create chat session
    let chatId = parsed.data.chatId ?? null;
    let existingMessages: ChatMessageItem[] = [];
    let currentTitle = "New Mentor Session";

    if (chatId) {
      const { data: chat } = await supabase
        .from("chats")
        .select("*")
        .eq("id", chatId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (chat) {
        existingMessages = (chat.messages as ChatMessageItem[]) ?? [];
        currentTitle = chat.title;
      } else {
        chatId = null;
      }
    }

    if (!chatId) {
      const autoTitle =
        parsed.data.message.length > 48
          ? `${parsed.data.message.slice(0, 45)}...`
          : parsed.data.message;
      const { data: created, error: createErr } = await supabase
        .from("chats")
        .insert({
          user_id: user.id,
          title: autoTitle,
          messages: [],
        })
        .select("*")
        .single();
      if (createErr || !created) {
        return NextResponse.json(
          { error: "Unable to start chat session." },
          { status: 500 }
        );
      }
      chatId = created.id;
      currentTitle = created.title;
    }

    // Gather student context for grounded mentorship
    const [{ data: profileData }, { data: roadmapData }, { data: resourcesData }] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase
          .from("roadmaps")
          .select("*")
          .eq("user_id", user.id)
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("resources").select("skill_name, title, provider").limit(30),
      ]);

    const profile = profileData as ProfileRecord | null;
    let chosenCareerTitle = "Not yet selected";
    if (profile?.chosen_career_id) {
      const { data: career } = await supabase
        .from("careers")
        .select("title")
        .eq("id", profile.chosen_career_id)
        .maybeSingle();
      if (career?.title) chosenCareerTitle = career.title;
    }

    let roadmapProgressText = "No active roadmap generated yet.";
    if (roadmapData) {
      const { data: tasksData } = await supabase
        .from("tasks")
        .select("title, is_completed, month_number")
        .eq("roadmap_id", roadmapData.id);
      const tasks = (tasksData ?? []) as Pick<
        TaskRecord,
        "title" | "is_completed" | "month_number"
      >[];
      const done = tasks.filter((t) => t.is_completed).length;
      const next = tasks.filter((t) => !t.is_completed).slice(0, 3);
      roadmapProgressText = `${roadmapData.career_title}: ${done}/${
        tasks.length
      } tasks completed. Next tasks: ${next.map((n) => n.title).join("; ")}`;
    }

    const systemInstruction =
      "You are a warm, practical, and honest AI Career Mentor for a student or fresher. " +
      "Tailor your advice to the student's actual profile, target career, and roadmap progress below. " +
      "CRITICAL RULES:\n" +
      "1. NEVER invent or output external URLs/links. If recommending study material, suggest they check the Learning Resources tab in this app (or name a resource title from the curated catalog below without inventing a URL).\n" +
      "2. NEVER invent salary numbers or job placement percentages.\n" +
      "3. Frame recommendations as guidance, not guarantees, and keep answers concise, structured, and actionable.\n\n" +
      `Student Context:\n` +
      `- Education: ${profile?.education_level ?? "Unknown"}, Branch: ${
        profile?.branch ?? "Unknown"
      }\n` +
      `- Current Skills: ${JSON.stringify(profile?.current_skills ?? [])}\n` +
      `- Weekly Study Hours: ${profile?.weekly_study_hours ?? 10} hrs/week\n` +
      `- Target Career: ${chosenCareerTitle}\n` +
      `- Roadmap Progress: ${roadmapProgressText}\n` +
      `- Curated Resource Titles Available in App: ${JSON.stringify(
        resourcesData ?? []
      )}`;

    const stream = await streamMentorChat({
      systemInstruction,
      history: existingMessages.slice(-12).map((m) => ({
        role: m.role,
        text: m.text,
      })),
      userMessage: parsed.data.message,
    });

    const userMsg: ChatMessageItem = {
      id: crypto.randomUUID(),
      role: "user",
      text: parsed.data.message,
      created_at: new Date().toISOString(),
    };

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullReply = "";
        try {
          for await (const chunk of stream) {
            const text = chunk.text ?? "";
            if (text) {
              fullReply += text;
              controller.enqueue(encoder.encode(text));
            }
          }

          const modelMsg: ChatMessageItem = {
            id: crypto.randomUUID(),
            role: "model",
            text:
              fullReply.trim() ||
              "I could not generate a response right now. Please try again.",
            created_at: new Date().toISOString(),
          };

          const updatedTitle =
            existingMessages.length === 0 && currentTitle === "New Mentor Session"
              ? parsed.data.message.slice(0, 48)
              : currentTitle;

          await supabase
            .from("chats")
            .update({
              title: updatedTitle,
              career_context: chosenCareerTitle,
              messages: [...existingMessages, userMsg, modelMsg],
            })
            .eq("id", chatId)
            .eq("user_id", user.id);

          controller.close();
        } catch (streamErr) {
          controller.error(streamErr);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Chat-Id": chatId ?? "",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Mentor chat failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
