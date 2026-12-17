"use client";

import { useMemo, useState } from "react";
import { BookOpen, ExternalLink, Filter, Search, Sparkles } from "lucide-react";
import type { ResourceRecord } from "@/types/database";

interface ResourcesViewProps {
  resources: ResourceRecord[];
  gapSkills: string[];
  initialSkillFilter: string;
}

export function ResourcesView({
  resources,
  gapSkills,
  initialSkillFilter,
}: ResourcesViewProps) {
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState(initialSkillFilter);
  const [typeFilter, setTypeFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [onlyGaps, setOnlyGaps] = useState(false);

  const skillOptions = useMemo(() => {
    const set = new Set(resources.map((r) => r.skill_name));
    return Array.from(set).sort();
  }, [resources]);

  const gapSet = useMemo(
    () => new Set(gapSkills.map((s) => s.toLowerCase())),
    [gapSkills]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (skillFilter !== "all" && r.skill_name !== skillFilter) return false;
      if (typeFilter !== "all" && r.resource_type !== typeFilter) return false;
      if (levelFilter !== "all" && r.level !== levelFilter) return false;
      if (onlyGaps && !gapSet.has(r.skill_name.toLowerCase())) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.skill_name.toLowerCase().includes(q) &&
        !r.provider.toLowerCase().includes(q) &&
        !(r.description || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [resources, search, skillFilter, typeFilter, levelFilter, onlyGaps, gapSet]);

  return (
    <div className="space-y-6">
      {/* Filter Card */}
      <div className="card-surface p-5 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6F675C]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search curated courses, docs, or skills..."
              className="input-field pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by skill"
            >
              <option value="all">All Skills ({skillOptions.length})</option>
              {skillOptions.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by type"
            >
              <option value="all">All Types</option>
              <option value="course">Course</option>
              <option value="documentation">Docs</option>
              <option value="practice">Practice</option>
              <option value="article">Article</option>
              <option value="book">Book</option>
              <option value="video">Video</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="input-field"
              aria-label="Filter by level"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {gapSkills.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EADFCB] pt-3 text-xs">
            <div className="flex items-center gap-2 text-[#6F675C]">
              <Sparkles className="h-3.5 w-3.5 text-[#B5603C]" />
              <span>
                Highlighted skills match your active career skill gaps:{" "}
                <strong className="text-[#2E2A25]">
                  {gapSkills.join(", ")}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOnlyGaps((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-medium transition-colors ${
                onlyGaps
                  ? "border-[#B5603C] bg-[#F6EAE3] text-[#B5603C]"
                  : "border-[#EADFCB] bg-[#FAF6EE] text-[#2E2A25]"
              }`}
            >
              <Filter className="h-3 w-3" />
              {onlyGaps ? "Showing Skill Gaps Only" : "Filter to My Skill Gaps"}
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-[#6F675C]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25]">
            No matching resources
          </h2>
          <p className="mt-1.5 text-sm text-[#6F675C]">
            Try clearing filters to explore the full curated database.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSkillFilter("all");
              setTypeFilter("all");
              setLevelFilter("all");
              setOnlyGaps(false);
            }}
            className="btn-secondary mt-4 text-sm"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => {
            const matchesGap = gapSet.has(res.skill_name.toLowerCase());
            return (
              <article
                key={res.id}
                className={`card-interactive flex flex-col justify-between p-5 ${
                  matchesGap ? "border-[#7D8F69]" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F6EAE3] px-2.5 py-0.5 text-[11px] font-semibold text-[#B5603C]">
                      {res.skill_name}
                    </span>
                    <span className="rounded-full border border-[#EADFCB] bg-[#FAF6EE] px-2 py-0.5 text-[10px] font-medium uppercase text-[#6F675C]">
                      {res.resource_type} · {res.level}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-lg font-semibold text-[#2E2A25]">
                    {res.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#4F5E3F]">
                    {res.provider} · {res.is_free ? "Free" : "Paid"}
                    {res.estimated_hours ? ` · ~${res.estimated_hours} hrs` : ""}
                  </p>
                  {res.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[#6F675C]">
                      {res.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EADFCB] pt-3">
                  {matchesGap ? (
                    <span className="text-[11px] font-semibold text-[#4F5E3F]">
                      Matches skill gap
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#6F675C]">
                      Curated resource
                    </span>
                  )}

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B5603C] hover:underline"
                  >
                    Open resource
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
