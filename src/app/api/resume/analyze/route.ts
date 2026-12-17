import { NextResponse } from "next/server";
import { extractText } from "unpdf";
import { createClient } from "@/lib/supabase/server";
import { generateStructuredJSON } from "@/lib/ai/gemini";
import { checkAndRecordAiRateLimit } from "@/lib/ai/rate-limit";
import { ResumeAnalysisResponseSchema } from "@/lib/ai/schemas";
import { recordStudyActivityStreak } from "@/lib/streak";
import type { CareerRecord } from "@/types/database";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const careerSlug = String(formData.get("careerSlug") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a PDF resume file." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "PDF file must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Only PDF (.pdf) resume files are supported." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const uploadBuffer = Buffer.from(arrayBuffer);
    const pdfBytes = new Uint8Array(arrayBuffer.slice(0));

    // Check %PDF magic bytes
    const header = uploadBuffer.subarray(0, 5).toString("ascii");
    if (!header.startsWith("%PDF-")) {
      return NextResponse.json(
        { error: "Uploaded file is not a valid PDF document." },
        { status: 400 }
      );
    }

    const rate = await checkAndRecordAiRateLimit(user.id, "resume_analyze", 15);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Hourly AI request limit reached. Try again in ${rate.resetMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    let extractedText = "";
    try {
      const result = await extractText(pdfBytes, { mergePages: true });
      extractedText = (result.text || "").trim();
    } catch {
      return NextResponse.json(
        { error: "Could not read text from this PDF. Please upload an unencrypted text-based PDF." },
        { status: 400 }
      );
    }

    if (extractedText.length < 40) {
      return NextResponse.json(
        {
          error:
            "Very little selectable text was found in this PDF (it may be a scanned image). Please export your resume as a text-based PDF.",
        },
        { status: 400 }
      );
    }

    let career: CareerRecord | null = null;
    if (careerSlug) {
      const { data } = await supabase
        .from("careers")
        .select("*")
        .eq("slug", careerSlug)
        .maybeSingle();
      career = (data as CareerRecord | null) ?? null;
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${user.id}/${Date.now()}-${safeFileName}`;

    const { error: uploadErr } = await supabase.storage
      .from("resumes")
      .upload(storagePath, uploadBuffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Failed to store resume securely: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const aiAnalysis = await generateStructuredJSON({
      systemInstruction:
        "You are an honest, constructive ATS resume reviewer for students and freshers. " +
        "Evaluate the resume text against the target career and its required skills. " +
        "Provide an ATS alignment score (0-100), concise summary feedback, concrete strengths, missing role keywords, and 3-6 specific line-by-line rewrites (showing original_line from the resume, improved_line with stronger action/impact phrasing without fabricating metrics, and reason). " +
        "Note this is guidance, not a guarantee of hiring.",
      prompt: JSON.stringify({
        target_role: career?.title ?? "Entry-Level Role",
        required_skills: career?.required_skills ?? [],
        resume_text: extractedText.slice(0, 12000),
      }),
      schema: ResumeAnalysisResponseSchema,
      temperature: 0.3,
    });

    const { data: savedResume, error: dbErr } = await supabase
      .from("resumes")
      .insert({
        user_id: user.id,
        target_career_id: career?.id ?? null,
        target_role: career?.title ?? "General Entry-Level",
        file_name: file.name,
        storage_path: storagePath,
        extracted_text: extractedText.slice(0, 15000),
        ats_score: aiAnalysis.ats_score,
        missing_keywords: aiAnalysis.missing_keywords,
        line_suggestions: aiAnalysis.line_suggestions,
        strengths: aiAnalysis.strengths,
        summary_feedback: aiAnalysis.summary_feedback,
      })
      .select("*")
      .single();

    if (dbErr) {
      return NextResponse.json(
        { error: "Failed to save resume analysis." },
        { status: 500 }
      );
    }

    await recordStudyActivityStreak(supabase, user.id);

    return NextResponse.json({ resume: savedResume });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to analyze resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
