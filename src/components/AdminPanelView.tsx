"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Loader2,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";
import type {
  AssessmentQuestionRecord,
  CareerRecord,
  ResourceRecord,
  SkillRecord,
} from "@/types/database";

interface AdminPanelViewProps {
  stats: {
    usersCount: number;
    assessmentsCount: number;
    roadmapsCount: number;
    resumesCount: number;
    interviewsCount: number;
    chatsCount: number;
    aiRequestsCount: number;
  };
  careers: CareerRecord[];
  skills: SkillRecord[];
  questions: AssessmentQuestionRecord[];
  resources: ResourceRecord[];
}

export function AdminPanelView({
  stats,
  careers: initialCareers,
  skills: initialSkills,
  questions: initialQuestions,
  resources: initialResources,
}: AdminPanelViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "careers" | "skills" | "questions" | "resources"
  >("careers");
  const [careers, setCareers] = useState(initialCareers);
  const [skills, setSkills] = useState(initialSkills);
  const [questions, setQuestions] = useState(initialQuestions);
  const [resources, setResources] = useState(initialResources);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick-add form states
  const [careerTitle, setCareerTitle] = useState("");
  const [careerSlug, setCareerSlug] = useState("");
  const [careerCategory, setCareerCategory] = useState("Software Engineering");
  const [careerField, setCareerField] = useState<"tech" | "non-tech" | "hybrid">("tech");
  const [careerSummary, setCareerSummary] = useState("");
  const [careerSkill, setCareerSkill] = useState("Python");

  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState("Programming");

  const [questionDim, setQuestionDim] = useState<
    "aptitude" | "interest" | "personality"
  >("aptitude");
  const [questionPrompt, setQuestionPrompt] = useState("");

  const [resSkill, setResSkill] = useState("Python");
  const [resTitle, setResTitle] = useState("");
  const [resProvider, setResProvider] = useState("");
  const [resUrl, setResUrl] = useState("");

  async function handleCreateCareer(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "career",
          title: careerTitle,
          slug: careerSlug || careerTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          category: careerCategory,
          field_type: careerField,
          summary: careerSummary,
          required_skills: [
            { skill_name: careerSkill, target_level: 4, importance: "core" },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create career.");
        return;
      }
      setCareers((prev) => [data.item, ...prev]);
      setCareerTitle("");
      setCareerSlug("");
      setCareerSummary("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateSkill(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "skill",
          name: skillName,
          category: skillCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to add skill.");
        return;
      }
      setSkills((prev) => [data.item, ...prev]);
      setSkillName("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateQuestion(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "question",
          dimension: questionDim,
          prompt: questionPrompt,
          options: [
            { id: "a", label: "Analyze data and logical structure", trait: "analytical", weight: 3 },
            { id: "b", label: "Design user flows and creative outputs", trait: "creative", weight: 3 },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to add question.");
        return;
      }
      setQuestions((prev) => [data.item, ...prev]);
      setQuestionPrompt("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateResource(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "resource",
          skill_name: resSkill,
          title: resTitle,
          provider: resProvider,
          url: resUrl,
          resource_type: "course",
          level: "beginner",
          is_free: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to add resource.");
        return;
      }
      setResources((prev) => [data.item, ...prev]);
      setResTitle("");
      setResProvider("");
      setResUrl("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(
    entity: "career" | "skill" | "question" | "resource",
    id: string
  ) {
    setError(null);
    const res = await fetch(
      `/api/admin/catalog?entity=${entity}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Unable to delete item.");
      return;
    }
    if (entity === "career") setCareers((p) => p.filter((x) => x.id !== id));
    if (entity === "skill") setSkills((p) => p.filter((x) => x.id !== id));
    if (entity === "question") setQuestions((p) => p.filter((x) => x.id !== id));
    if (entity === "resource") setResources((p) => p.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-8">
      {/* Usage Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Registered Users", val: stats.usersCount },
          { label: "Completed Assessments", val: stats.assessmentsCount },
          { label: "Roadmaps & Resumes", val: stats.roadmapsCount + stats.resumesCount },
          { label: "AI Requests Logged", val: stats.aiRequestsCount },
        ].map((item) => (
          <div key={item.label} className="card-surface p-5">
            <p className="text-xs font-medium text-[#6F675C]">{item.label}</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "careers" as const, label: `Careers (${careers.length})`, icon: Briefcase },
          { id: "skills" as const, label: `Skills (${skills.length})`, icon: Wrench },
          { id: "questions" as const, label: `Questions (${questions.length})`, icon: ClipboardCheck },
          { id: "resources" as const, label: `Resources (${resources.length})`, icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[#B5603C] text-[#FFFDF8]"
                  : "border border-[#EADFCB] bg-[#FFFDF8] text-[#2E2A25] hover:bg-[#F3ECDF]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {tab === "careers" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateCareer} className="card-surface p-5 space-y-3 lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold">Add Career</h2>
            <input
              type="text"
              required
              value={careerTitle}
              onChange={(e) => setCareerTitle(e.target.value)}
              placeholder="Title (e.g., Solutions Architect)"
              className="input-field"
            />
            <input
              type="text"
              value={careerSlug}
              onChange={(e) => setCareerSlug(e.target.value)}
              placeholder="Slug (auto if blank)"
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={careerCategory}
                onChange={(e) => setCareerCategory(e.target.value)}
                placeholder="Category"
                className="input-field"
              />
              <select
                value={careerField}
                onChange={(e) =>
                  setCareerField(e.target.value as "tech" | "non-tech" | "hybrid")
                }
                className="input-field"
              >
                <option value="tech">tech</option>
                <option value="hybrid">hybrid</option>
                <option value="non-tech">non-tech</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={careerSkill}
              onChange={(e) => setCareerSkill(e.target.value)}
              placeholder="Primary core skill"
              className="input-field"
            />
            <textarea
              rows={3}
              required
              value={careerSummary}
              onChange={(e) => setCareerSummary(e.target.value)}
              placeholder="Concise career summary..."
              className="input-field"
            />
            <button type="submit" disabled={busy} className="btn-primary w-full text-xs">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add Career
            </button>
          </form>

          <div className="card-surface p-5 lg:col-span-8">
            <h2 className="font-serif text-lg font-semibold">Catalog Careers</h2>
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
              {careers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#2E2A25]">{c.title}</p>
                    <p className="text-xs text-[#6F675C]">
                      {c.field_type} · {c.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete("career", c.id)}
                    aria-label={`Delete ${c.title}`}
                    className="rounded-lg p-1.5 text-[#6F675C] hover:bg-[#FFFDF8] hover:text-[#B5603C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "skills" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateSkill} className="card-surface p-5 space-y-3 lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold">Add Skill</h2>
            <input
              type="text"
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="Skill name"
              className="input-field"
            />
            <input
              type="text"
              required
              value={skillCategory}
              onChange={(e) => setSkillCategory(e.target.value)}
              placeholder="Category"
              className="input-field"
            />
            <button type="submit" disabled={busy} className="btn-primary w-full text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Skill
            </button>
          </form>

          <div className="card-surface p-5 lg:col-span-8">
            <h2 className="font-serif text-lg font-semibold">Skills List</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-3.5 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#2E2A25]">{s.name}</p>
                    <p className="text-[#6F675C]">{s.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete("skill", s.id)}
                    className="p-1 text-[#6F675C] hover:text-[#B5603C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "questions" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateQuestion} className="card-surface p-5 space-y-3 lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold">Add Question</h2>
            <select
              value={questionDim}
              onChange={(e) =>
                setQuestionDim(
                  e.target.value as "aptitude" | "interest" | "personality"
                )
              }
              className="input-field"
            >
              <option value="aptitude">aptitude</option>
              <option value="interest">interest</option>
              <option value="personality">personality</option>
            </select>
            <textarea
              rows={3}
              required
              value={questionPrompt}
              onChange={(e) => setQuestionPrompt(e.target.value)}
              placeholder="Assessment question prompt..."
              className="input-field"
            />
            <button type="submit" disabled={busy} className="btn-primary w-full text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Question
            </button>
          </form>

          <div className="card-surface p-5 lg:col-span-8">
            <h2 className="font-serif text-lg font-semibold">Assessment Questions</h2>
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-3 text-xs"
                >
                  <div>
                    <span className="font-semibold uppercase text-[#B5603C]">
                      {q.dimension}
                    </span>
                    <p className="mt-1 text-[#2E2A25]">{q.prompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete("question", q.id)}
                    className="p-1 text-[#6F675C] hover:text-[#B5603C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "resources" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateResource} className="card-surface p-5 space-y-3 lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold">Add Resource</h2>
            <input
              type="text"
              required
              value={resSkill}
              onChange={(e) => setResSkill(e.target.value)}
              placeholder="Skill name (e.g., Python)"
              className="input-field"
            />
            <input
              type="text"
              required
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Resource title"
              className="input-field"
            />
            <input
              type="text"
              required
              value={resProvider}
              onChange={(e) => setResProvider(e.target.value)}
              placeholder="Provider"
              className="input-field"
            />
            <input
              type="url"
              required
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              placeholder="https://..."
              className="input-field"
            />
            <button type="submit" disabled={busy} className="btn-primary w-full text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Resource
            </button>
          </form>

          <div className="card-surface p-5 lg:col-span-8">
            <h2 className="font-serif text-lg font-semibold">Curated Resources</h2>
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#2E2A25]">
                      {r.title}
                    </p>
                    <p className="truncate text-[#6F675C]">
                      {r.skill_name} · {r.provider}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete("resource", r.id)}
                    className="p-1 text-[#6F675C] hover:text-[#B5603C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
