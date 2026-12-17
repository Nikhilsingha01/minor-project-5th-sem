import { z } from "zod";

export const CareerRecommendationsResponseSchema = z.object({
  summary: z.string().min(10).max(800),
  recommendations: z
    .array(
      z.object({
        career_slug: z.string().min(1),
        career_title: z.string().min(1),
        match_score: z.number().int().min(35).max(99),
        reasons: z.array(z.string().min(5)).min(2).max(4),
        required_skills: z.array(z.string().min(1)).min(3).max(8),
        challenges: z.array(z.string().min(5)).min(2).max(4),
        first_step: z.string().min(5),
      })
    )
    .min(3)
    .max(6),
});

export const RoadmapResponseSchema = z.object({
  overview: z.string().min(15).max(800),
  total_months: z.number().int().min(3).max(6),
  months: z
    .array(
      z.object({
        month_number: z.number().int().min(1).max(6),
        month_theme: z.string().min(3).max(120),
        items: z
          .array(
            z.object({
              task_type: z.enum(["task", "project", "milestone"]),
              title: z.string().min(3).max(160),
              description: z.string().min(5).max(400),
              estimated_hours: z.number().int().min(1).max(40),
              skill_tag: z.string().min(1).max(80),
            })
          )
          .min(2)
          .max(6),
      })
    )
    .min(3)
    .max(6),
});

export const ResumeAnalysisResponseSchema = z.object({
  ats_score: z.number().int().min(0).max(100),
  summary_feedback: z.string().min(15).max(900),
  strengths: z.array(z.string().min(4)).min(1).max(6),
  missing_keywords: z.array(z.string().min(1)).max(15),
  line_suggestions: z
    .array(
      z.object({
        original_line: z.string().min(2).max(400),
        improved_line: z.string().min(4).max(500),
        reason: z.string().min(4).max(300),
      })
    )
    .min(1)
    .max(8),
});

export const InterviewQuestionsResponseSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string().min(10).max(500),
        category: z.enum(["technical", "behavioral", "scenario"]),
        focus_skill: z.string().min(1).max(100),
      })
    )
    .length(5),
});

export const InterviewEvaluationResponseSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  overall_feedback: z.string().min(15).max(900),
  evaluations: z
    .array(
      z.object({
        question_id: z.string().min(1),
        score: z.number().int().min(0).max(10),
        feedback: z.string().min(8).max(500),
        improvement_tip: z.string().min(8).max(400),
      })
    )
    .min(1)
    .max(5),
});
