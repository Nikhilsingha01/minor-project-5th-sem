"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import type { ProfileRecord, SkillLevelEntry, SkillRecord } from "@/types/database";

interface OnboardingWizardProps {
  initialProfile: ProfileRecord | null;
  availableSkills: SkillRecord[];
  defaultName: string;
}

const EDUCATION_LEVELS = [
  "High School / 12th Grade",
  "Undergraduate (B.Tech / B.E. / B.Sc / B.Com / BBA / BA)",
  "Postgraduate (M.Tech / M.Sc / MBA / MCA)",
  "Recent Graduate / Fresher",
  "Diploma / Bootcamp / Self-Taught",
];

const WORK_STYLES = [
  {
    value: "Deep Technical Builder",
    desc: "Long focus blocks designing software, tools, or engineering solutions",
  },
  {
    value: "Analytical & Research Oriented",
    desc: "Investigating datasets, numbers, trends, and structured evidence",
  },
  {
    value: "Collaborative Product & Strategy",
    desc: "Aligning stakeholders, solving business cases, and shipping user value",
  },
  {
    value: "Creative & Communication Focused",
    desc: "Crafting user experiences, clear writing, or digital campaigns",
  },
  {
    value: "Structured Operations & People",
    desc: "Organizing processes, teams, compliance, or logistics reliably",
  },
];

const INTEREST_OPTIONS = [
  "Software & Web Apps",
  "Data & AI",
  "Cybersecurity & Cloud",
  "Product & Strategy",
  "UX / UI Design",
  "Finance & Investing",
  "Marketing & Growth",
  "Business Consulting",
  "Human Resources & Talent",
  "Supply Chain & Operations",
  "Mechanical & Hardware",
  "Technical Writing",
  "Healthcare & Informatics",
  "Accounting & Auditing",
];

export function OnboardingWizard({
  initialProfile,
  availableSkills,
  defaultName,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(
    initialProfile?.full_name || defaultName || ""
  );
  const [educationLevel, setEducationLevel] = useState(
    initialProfile?.education_level || EDUCATION_LEVELS[1]
  );
  const [branch, setBranch] = useState(initialProfile?.branch || "");
  const [graduationYear, setGraduationYear] = useState(
    initialProfile?.graduation_year ?? 2026
  );

  const [selectedSkills, setSelectedSkills] = useState<SkillLevelEntry[]>(
    initialProfile?.current_skills?.length ? initialProfile.current_skills : []
  );
  const [customSkill, setCustomSkill] = useState("");

  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests?.length ? initialProfile.interests : []
  );
  const [preferredWorkStyle, setPreferredWorkStyle] = useState(
    initialProfile?.preferred_work_style || WORK_STYLES[0].value
  );

  const [careerGoals, setCareerGoals] = useState(
    initialProfile?.career_goals || ""
  );
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(
    initialProfile?.weekly_study_hours ?? 10
  );

  function toggleSkill(name: string) {
    setSelectedSkills((prev) => {
      const exists = prev.find((s) => s.name === name);
      if (exists) return prev.filter((s) => s.name !== name);
      return [...prev, { name, level: 2 }];
    });
  }

  function updateSkillLevel(name: string, level: number) {
    setSelectedSkills((prev) =>
      prev.map((s) => (s.name === name ? { ...s, level } : s))
    );
  }

  function addCustomSkill() {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills((prev) => [...prev, { name: trimmed, level: 2 }]);
    }
    setCustomSkill("");
  }

  function toggleInterest(tag: string) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((i) => i !== tag) : [...prev, tag]
    );
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (fullName.trim().length < 2) return "Please enter your full name.";
      if (branch.trim().length < 2)
        return "Please enter your branch, stream, or major.";
    }
    if (current === 3 && interests.length === 0) {
      return "Please select at least one interest area.";
    }
    if (current === 4 && careerGoals.trim().length < 5) {
      return "Please share a short sentence about your career goals.";
    }
    return null;
  }

  function handleNext() {
    const issue = validateStep(step);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const issue = validateStep(4);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          education_level: educationLevel,
          branch: branch.trim(),
          graduation_year: Number(graduationYear),
          current_skills: selectedSkills,
          interests,
          preferred_work_style: preferredWorkStyle,
          career_goals: careerGoals.trim(),
          weekly_study_hours: Number(weeklyStudyHours),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save onboarding profile.");
        return;
      }

      router.push("/assessment");
      router.refresh();
    } catch {
      setError("Network error while saving onboarding profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-medium text-[#6F675C]">
          <span>Step {step} of 4</span>
          <span>{Math.round((step / 4) * 100)}% complete</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
          <div
            className="h-full rounded-full bg-[#B5603C] transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-[11px] font-medium">
          {["Education", "Skills", "Interests", "Goals & Hours"].map(
            (label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (idx + 1 < step) {
                    setError(null);
                    setStep(idx + 1);
                  }
                }}
                className={`text-left ${
                  step === idx + 1
                    ? "font-semibold text-[#B5603C]"
                    : idx + 1 < step
                    ? "text-[#4F5E3F]"
                    : "text-[#6F675C]"
                }`}
              >
                {idx + 1}. {label}
              </button>
            )
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2E2A25]">
                Academic Background
              </h2>
              <p className="mt-1 text-sm text-[#6F675C]">
                Tell us where you are starting from so career recommendations reflect
                your background.
              </p>
            </div>

            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="education" className="mb-1.5 block text-xs font-medium">
                Education level
              </label>
              <select
                id="education"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="input-field"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="branch" className="mb-1.5 block text-xs font-medium">
                  Branch / Major / Stream
                </label>
                <input
                  id="branch"
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g., Computer Science, B.Com Finance, Mechanical"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="gradYear" className="mb-1.5 block text-xs font-medium">
                  Graduation year (actual or expected)
                </label>
                <input
                  id="gradYear"
                  type="number"
                  min={1995}
                  max={2035}
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2E2A25]">
                Current Skills & Proficiency
              </h2>
              <p className="mt-1 text-sm text-[#6F675C]">
                Select skills you already know (even at beginner level 1) so your
                skill-gap analysis is accurate.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSkills.map((skill) => {
                const active = selectedSkills.some((s) => s.name === skill.name);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.name)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#B5603C] bg-[#F6EAE3] text-[#B5603C]"
                        : "border-[#EADFCB] bg-[#FAF6EE] text-[#2E2A25] hover:bg-[#F3ECDF]"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    {skill.name}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSkill();
                  }
                }}
                placeholder="Add another skill (e.g., Power BI, Java, Public Speaking)"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                className="btn-secondary shrink-0 text-sm"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {selectedSkills.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                  Rate your current level (1 = Beginner, 5 = Job-Ready)
                </p>
                <div className="space-y-2.5">
                  {selectedSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EADFCB] bg-[#FFFDF8] px-3.5 py-2.5"
                    >
                      <span className="text-sm font-medium text-[#2E2A25]">
                        {skill.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => updateSkillLevel(skill.name, lvl)}
                            className={`h-7 w-7 rounded-lg text-xs font-semibold transition-colors ${
                              skill.level === lvl
                                ? "bg-[#B5603C] text-[#FFFDF8]"
                                : "border border-[#EADFCB] bg-[#FAF6EE] text-[#6F675C] hover:text-[#2E2A25]"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => toggleSkill(skill.name)}
                          className="ml-1 rounded-lg p-1 text-[#6F675C] hover:bg-[#F3ECDF]"
                          aria-label={`Remove ${skill.name}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2E2A25]">
                Interests & Preferred Work Style
              </h2>
              <p className="mt-1 text-sm text-[#6F675C]">
                Select domains you are curious to explore and how you work best.
              </p>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                Areas of Interest (choose at least 1)
              </p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((tag) => {
                  const active = interests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#7D8F69] bg-[#EEF2E9] text-[#3E4D30]"
                          : "border-[#EADFCB] bg-[#FAF6EE] text-[#2E2A25] hover:bg-[#F3ECDF]"
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                Preferred Work Style
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {WORK_STYLES.map((ws) => {
                  const active = preferredWorkStyle === ws.value;
                  return (
                    <button
                      key={ws.value}
                      type="button"
                      onClick={() => setPreferredWorkStyle(ws.value)}
                      className={`rounded-2xl border p-4 text-left transition-colors ${
                        active
                          ? "border-[#B5603C] bg-[#F6EAE3]/70"
                          : "border-[#EADFCB] bg-[#FAF6EE] hover:bg-[#F3ECDF]/60"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#2E2A25]">
                        {ws.value}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#6F675C]">
                        {ws.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2E2A25]">
                Goals & Weekly Study Budget
              </h2>
              <p className="mt-1 text-sm text-[#6F675C]">
                Your roadmap scales to your real weekly hours so you stay consistent
                without burning out.
              </p>
            </div>

            <div>
              <label htmlFor="goals" className="mb-1.5 block text-xs font-medium">
                What are you aiming for over the next 6 to 12 months?
              </label>
              <textarea
                id="goals"
                rows={4}
                required
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="e.g., Land a summer internship or entry-level analyst/developer role while finishing my final year."
                className="input-field"
              />
            </div>

            <div className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-5">
              <div className="flex items-center justify-between">
                <label htmlFor="studyHours" className="text-sm font-semibold text-[#2E2A25]">
                  Weekly Study Hours Available
                </label>
                <span className="rounded-full bg-[#F6EAE3] px-3 py-1 text-sm font-semibold text-[#B5603C]">
                  {weeklyStudyHours} hrs / week
                </span>
              </div>
              <input
                id="studyHours"
                type="range"
                min={2}
                max={45}
                step={1}
                value={weeklyStudyHours}
                onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
                className="mt-4 w-full accent-[#B5603C]"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-[#6F675C]">
                <span>2 hrs (light)</span>
                <span>10–15 hrs (steady)</span>
                <span>30+ hrs (intensive)</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-[#EADFCB] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => s - 1);
              }}
              className="btn-secondary text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary text-sm"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="btn-primary text-sm"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving profile...
                </>
              ) : (
                <>
                  Save & Start Assessment
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
