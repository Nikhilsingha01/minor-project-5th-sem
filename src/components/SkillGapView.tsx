"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { ArrowRight, BookOpen, Loader2, Route } from "lucide-react";
import type { CareerRecord, SkillLevelEntry } from "@/types/database";

interface SkillGapViewProps {
  careers: CareerRecord[];
  initialCareerSlug: string;
  initialSkills: SkillLevelEntry[];
}

export function SkillGapView({
  careers,
  initialCareerSlug,
  initialSkills,
}: SkillGapViewProps) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(initialCareerSlug);
  const [userSkills, setUserSkills] = useState<SkillLevelEntry[]>(initialSkills);
  const [savingSkill, setSavingSkill] = useState<string | null>(null);

  const activeCareer =
    careers.find((c) => c.slug === selectedSlug) ?? careers[0];

  const skillAnalysis = useMemo(() => {
    if (!activeCareer) return [];
    const currentMap = new Map(
      userSkills.map((s) => [s.name.toLowerCase(), s.level])
    );

    const importanceWeight: Record<string, number> = {
      core: 3,
      important: 2,
      "nice-to-have": 1,
    };

    return activeCareer.required_skills
      .map((req) => {
        const current = currentMap.get(req.skill_name.toLowerCase()) ?? 0;
        const gap = Math.max(0, req.target_level - current);
        return {
          skill: req.skill_name,
          shortLabel:
            req.skill_name.length > 16
              ? `${req.skill_name.slice(0, 15)}…`
              : req.skill_name,
          current,
          required: req.target_level,
          gap,
          importance: req.importance,
          priorityScore: gap * (importanceWeight[req.importance] ?? 1),
        };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore || b.gap - a.gap);
  }, [activeCareer, userSkills]);

  async function updateSkillLevel(skillName: string, level: number) {
    setSavingSkill(skillName);
    try {
      const res = await fetch("/api/skill-gap/update-skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillName, level }),
      });
      const data = await res.json();
      if (res.ok && data.current_skills) {
        setUserSkills(data.current_skills);
        router.refresh();
      }
    } finally {
      setSavingSkill(null);
    }
  }

  if (!activeCareer) {
    return (
      <div className="card-surface p-8 text-center text-sm text-[#6F675C]">
        No careers found in the catalog.
      </div>
    );
  }

  const totalGapPoints = skillAnalysis.reduce((sum, s) => sum + s.gap, 0);
  const readyCount = skillAnalysis.filter((s) => s.gap === 0).length;

  return (
    <div className="space-y-6">
      {/* Career Selector Bar */}
      <div className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label
            htmlFor="career-select"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
          >
            Target Career to Analyze
          </label>
          <select
            id="career-select"
            value={activeCareer.slug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="input-field mt-1.5 max-w-md"
          >
            {careers.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.title} ({c.field_type})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-2 text-xs">
            <span className="text-[#6F675C]">Skills on target: </span>
            <strong className="text-[#4F5E3F]">
              {readyCount} / {skillAnalysis.length}
            </strong>
          </div>
          <Link
            href={`/roadmap?career=${encodeURIComponent(activeCareer.slug)}`}
            className="btn-primary text-sm"
          >
            <Route className="h-4 w-4" />
            Generate Roadmap
          </Link>
        </div>
      </div>

      {/* Radar Chart + Priority List */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
                Current vs. Required Radar
              </h2>
              <p className="mt-1 text-xs text-[#6F675C]">
                Scale from 0 (Not started) to 5 (Job-ready proficiency)
              </p>
            </div>
            <span className="rounded-full bg-[#F6EAE3] px-3 py-1 text-xs font-semibold text-[#B5603C]">
              {totalGapPoints} gap pts
            </span>
          </div>

          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={skillAnalysis}>
                <PolarGrid stroke="#EADFCB" />
                <PolarAngleAxis
                  dataKey="shortLabel"
                  tick={{ fill: "#2E2A25", fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 5]}
                  tickCount={6}
                  tick={{ fill: "#6F675C", fontSize: 10 }}
                />
                <Radar
                  name="Required Level"
                  dataKey="required"
                  stroke="#B5603C"
                  fill="#B5603C"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Radar
                  name="Current Level"
                  dataKey="current"
                  stroke="#7D8F69"
                  fill="#7D8F69"
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFDF8",
                    borderColor: "#EADFCB",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6 lg:col-span-6">
          <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
            Priority Gap List
          </h2>
          <p className="mt-1 text-xs text-[#6F675C]">
            Ranked by gap size and role importance. Update your level as you learn.
          </p>

          <div className="mt-4 space-y-3">
            {skillAnalysis.map((item) => (
              <div
                key={item.skill}
                className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#2E2A25]">
                        {item.skill}
                      </span>
                      <span className="rounded-full border border-[#EADFCB] bg-[#FFFDF8] px-2 py-0.5 text-[10px] font-medium uppercase text-[#6F675C]">
                        {item.importance}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6F675C]">
                      Current: <strong>{item.current}</strong> · Target:{" "}
                      <strong>{item.required}</strong>{" "}
                      {item.gap > 0 ? (
                        <span className="font-semibold text-[#B5603C]">
                          (Gap: {item.gap})
                        </span>
                      ) : (
                        <span className="font-semibold text-[#4F5E3F]">
                          (Target met)
                        </span>
                      )}
                    </p>
                  </div>

                  <Link
                    href={`/resources?skill=${encodeURIComponent(item.skill)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B5603C] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Resources
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <span className="mr-1 text-[11px] text-[#6F675C]">
                    Your level:
                  </span>
                  {[0, 1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={savingSkill === item.skill}
                      onClick={() => updateSkillLevel(item.skill, lvl)}
                      className={`h-7 w-7 rounded-lg text-xs font-semibold transition-colors ${
                        item.current === lvl
                          ? "bg-[#7D8F69] text-[#FFFDF8]"
                          : "border border-[#EADFCB] bg-[#FFFDF8] text-[#6F675C] hover:text-[#2E2A25]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                  {savingSkill === item.skill && (
                    <Loader2 className="ml-1 h-3.5 w-3.5 animate-spin text-[#B5603C]" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
