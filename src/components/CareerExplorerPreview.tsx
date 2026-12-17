"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Search,
  Briefcase,
  ExternalLink,
  ArrowRight,
  GitCompare,
  Check,
  X,
} from "lucide-react";
import type { CareerRecord } from "@/types/database";

interface CareerExplorerPreviewProps {
  careers: CareerRecord[];
}

export function CareerExplorerPreview({ careers }: CareerExplorerPreviewProps) {
  const [query, setQuery] = useState("");
  const [fieldFilter, setFieldFilter] = useState<
    "all" | "tech" | "hybrid" | "non-tech"
  >("all");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return careers.filter((career) => {
      const matchesField =
        fieldFilter === "all" || career.field_type === fieldFilter;
      const matchesQuery =
        !q ||
        career.title.toLowerCase().includes(q) ||
        career.category.toLowerCase().includes(q) ||
        career.summary.toLowerCase().includes(q) ||
        career.required_skills.some((s) =>
          s.skill_name.toLowerCase().includes(q)
        );
      return matchesField && matchesQuery;
    });
  }, [careers, query, fieldFilter]);

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return prev;
      return [...prev, slug];
    });
  }

  return (
    <div className="pb-16">
      <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6F675C]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by role, skill, or field (e.g., SQL, Finance, Design)..."
            className="input-field pl-10"
            aria-label="Search careers"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "tech", "hybrid", "non-tech"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFieldFilter(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                fieldFilter === tab
                  ? "bg-[#B5603C] text-[#FFFDF8]"
                  : "border border-[#EADFCB] bg-[#FAF6EE] text-[#6F675C] hover:text-[#2E2A25]"
              }`}
            >
              {tab === "all" ? `All (${careers.length})` : tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface mt-8 p-10 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-[#6F675C]" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25]">
            No matching careers found
          </h2>
          <p className="mt-1.5 text-sm text-[#6F675C]">
            Try clearing your search or switching the field filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFieldFilter("all");
            }}
            className="btn-secondary mt-4 text-sm"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((career) => {
            const isSelected = compareSlugs.includes(career.slug);
            const disableCompare = !isSelected && compareSlugs.length >= 3;

            return (
              <article
                key={career.id}
                className={`card-interactive flex flex-col justify-between p-6 ${
                  isSelected ? "border-[#B5603C] ring-1 ring-[#B5603C]/35" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        career.field_type === "tech"
                          ? "bg-[#F6EAE3] text-[#B5603C]"
                          : career.field_type === "hybrid"
                          ? "bg-[#EEF2E9] text-[#4F5E3F]"
                          : "bg-[#F3ECDF] text-[#2E2A25]"
                      }`}
                    >
                      {career.field_type}
                    </span>
                    <span className="text-xs text-[#6F675C]">
                      {career.category}
                    </span>
                  </div>

                  <Link href={`/explore/${career.slug}`} className="group block">
                    <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25] transition-colors group-hover:text-[#B5603C]">
                      {career.title}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-[#6F675C]">
                    {career.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {career.required_skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill.skill_name}
                        className="rounded-lg border border-[#EADFCB] bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-medium text-[#2E2A25]"
                      >
                        {skill.skill_name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#EADFCB] pt-4">
                  <div className="text-xs text-[#6F675C]">
                    {career.entry_salary_range && (
                      <p className="font-medium text-[#2E2A25]">
                        {career.entry_salary_range}
                      </p>
                    )}
                    {career.growth_outlook && (
                      <p className="mt-0.5">{career.growth_outlook}</p>
                    )}
                    {career.market_data_source && (
                      <p className="mt-1 flex items-center gap-1 text-[11px]">
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        {career.market_data_source} · {career.market_data_date}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={disableCompare}
                      onClick={() => toggleCompare(career.slug)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-45 ${
                        isSelected
                          ? "border-[#B5603C] bg-[#F6EAE3] text-[#B5603C]"
                          : "border-[#EADFCB] bg-[#FAF6EE] text-[#2E2A25] hover:bg-[#F3ECDF]"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Selected
                        </>
                      ) : (
                        <>
                          <GitCompare className="h-3.5 w-3.5" />
                          Compare
                        </>
                      )}
                    </button>

                    <Link
                      href={`/explore/${career.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#B5603C] hover:underline"
                    >
                      View details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sticky Compare Bar */}
      {compareSlugs.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-2xl px-4">
          <div className="card-surface flex flex-wrap items-center justify-between gap-3 border-[#B5603C]/50 bg-[#FFFDF8] px-4 py-3 shadow-lg">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#2E2A25]">
                Compare ({compareSlugs.length}/3):
              </span>
              {compareSlugs.map((slug) => {
                const c = careers.find((item) => item.slug === slug);
                return (
                  <span
                    key={slug}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F6EAE3] px-2.5 py-1 font-medium text-[#B5603C]"
                  >
                    {c?.title ?? slug}
                    <button
                      type="button"
                      onClick={() => toggleCompare(slug)}
                      aria-label={`Remove ${c?.title ?? slug} from comparison`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="text-xs font-medium text-[#6F675C] hover:text-[#2E2A25]"
              >
                Clear
              </button>
              <Link
                href={`/explore/compare?slugs=${encodeURIComponent(
                  compareSlugs.join(",")
                )}`}
                className="btn-primary py-1.5 px-3.5 text-xs"
              >
                Compare Side-by-Side
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
