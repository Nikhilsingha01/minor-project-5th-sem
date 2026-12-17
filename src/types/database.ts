export type UserRole = "user" | "admin";

export interface UserRecord {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface SkillLevelEntry {
  name: string;
  level: number; // 1 to 5
}

export interface ProfileRecord {
  id: string;
  full_name: string | null;
  education_level: string | null;
  branch: string | null;
  graduation_year: number | null;
  current_skills: SkillLevelEntry[];
  interests: string[];
  preferred_work_style: string | null;
  career_goals: string | null;
  weekly_study_hours: number;
  chosen_career_id: string | null;
  onboarding_completed: boolean;
  streak_count: number;
  last_active_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CareerSkillRequirement {
  skill_name: string;
  target_level: number;
  importance: "core" | "important" | "nice-to-have";
}

export interface CareerRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  field_type: "tech" | "non-tech" | "hybrid";
  summary: string;
  day_to_day: string | null;
  required_skills: CareerSkillRequirement[];
  challenges: string[];
  first_steps: string[];
  education_paths: string[];
  work_styles: string[];
  entry_salary_range: string | null;
  growth_outlook: string | null;
  market_data_source: string | null;
  market_data_date: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
}

export interface AssessmentQuestionRecord {
  id: string;
  dimension: "aptitude" | "interest" | "personality";
  prompt: string;
  options: Array<{ id: string; label: string; trait: string; weight: number }>;
  order_index: number;
  is_active: boolean;
}

export interface CareerRecommendationItem {
  career_slug: string;
  career_title: string;
  match_score: number;
  reasons: string[];
  required_skills: string[];
  challenges: string[];
  first_step: string;
}

export interface AssessmentRecord {
  id: string;
  user_id: string;
  status: "in_progress" | "completed";
  answers: Record<string, string>;
  aptitude_scores: Record<string, number>;
  interest_scores: Record<string, number>;
  personality_traits: Record<string, number>;
  recommendations: CareerRecommendationItem[];
  ai_disclaimer: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoadmapRecord {
  id: string;
  user_id: string;
  career_id: string | null;
  career_title: string;
  weekly_hours: number;
  total_months: number;
  overview: string | null;
  skill_gap_snapshot: Array<{
    skill_name: string;
    current_level: number;
    target_level: number;
    gap: number;
  }>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskRecord {
  id: string;
  roadmap_id: string;
  user_id: string;
  month_number: number;
  month_theme: string | null;
  task_type: "task" | "project" | "milestone";
  title: string;
  description: string | null;
  estimated_hours: number;
  skill_tag: string | null;
  is_completed: boolean;
  completed_at: string | null;
  order_index: number;
  created_at: string;
}

export interface ResumeLineSuggestion {
  original_line: string;
  improved_line: string;
  reason: string;
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  target_career_id: string | null;
  target_role: string | null;
  file_name: string;
  storage_path: string;
  extracted_text: string | null;
  ats_score: number | null;
  missing_keywords: string[];
  line_suggestions: ResumeLineSuggestion[];
  strengths: string[];
  summary_feedback: string | null;
  created_at: string;
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  category: "technical" | "behavioral" | "scenario";
  focus_skill: string;
}

export interface InterviewAnswerEvaluation {
  question_id: string;
  question: string;
  user_answer: string;
  score: number; // 0 to 10
  feedback: string;
  improvement_tip: string;
}

export interface InterviewRecord {
  id: string;
  user_id: string;
  career_id: string | null;
  role_title: string;
  difficulty: "fresher" | "internship" | "junior";
  questions: InterviewQuestionItem[];
  answers: InterviewAnswerEvaluation[];
  overall_score: number | null;
  overall_feedback: string | null;
  status: "in_progress" | "completed";
  created_at: string;
  completed_at: string | null;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "model";
  text: string;
  created_at: string;
}

export interface ChatRecord {
  id: string;
  user_id: string;
  title: string;
  career_context: string | null;
  messages: ChatMessageItem[];
  created_at: string;
  updated_at: string;
}

export interface ResourceRecord {
  id: string;
  skill_id: string | null;
  skill_name: string;
  title: string;
  provider: string;
  url: string;
  resource_type:
    | "course"
    | "article"
    | "video"
    | "book"
    | "practice"
    | "documentation";
  level: "beginner" | "intermediate" | "advanced";
  is_free: boolean;
  estimated_hours: number | null;
  description: string | null;
  created_at: string;
}
