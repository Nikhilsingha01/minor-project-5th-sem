"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  RefreshCw,
  Route,
  Sparkles,
} from "lucide-react";
import type { CareerRecord, RoadmapRecord, TaskRecord } from "@/types/database";

interface RoadmapViewProps {
  careers: CareerRecord[];
  initialCareerSlug: string;
  weeklyHours: number;
  initialRoadmap: RoadmapRecord | null;
  initialTasks: TaskRecord[];
}

export function RoadmapView({
  careers,
  initialCareerSlug,
  weeklyHours,
  initialRoadmap,
  initialTasks,
}: RoadmapViewProps) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(initialCareerSlug);
  const [totalMonths, setTotalMonths] = useState(
    initialRoadmap?.total_months ?? (weeklyHours >= 18 ? 3 : weeklyHours >= 10 ? 4 : 6)
  );
  const [roadmap, setRoadmap] = useState<RoadmapRecord | null>(initialRoadmap);
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks);
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const groupedByMonth = useMemo(() => {
    const groups = new Map<number, { theme: string; items: TaskRecord[] }>();
    for (const task of tasks) {
      const existing = groups.get(task.month_number);
      if (existing) {
        existing.items.push(task);
      } else {
        groups.set(task.month_number, {
          theme: task.month_theme || `Month ${task.month_number}`,
          items: [task],
        });
      }
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [tasks]);

  const completedCount = tasks.filter((t) => t.is_completed).length;
  const progressPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  async function handleGenerate() {
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerSlug: selectedSlug,
          totalMonths,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not generate roadmap. Please retry.");
        return;
      }
      setRoadmap(data.roadmap);
      setTasks(data.tasks ?? []);
      router.refresh();
    } catch {
      setError("Network error generating roadmap. Please retry.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleTask(task: TaskRecord) {
    setTogglingId(task.id);
    const nextVal = !task.is_completed;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_completed: nextVal } : t))
    );
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_completed: nextVal }),
      });
      if (!res.ok) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === task.id ? { ...t, is_completed: task.is_completed } : t
          )
        );
      } else {
        router.refresh();
      }
    } catch {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, is_completed: task.is_completed } : t
        )
      );
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Generator Controls */}
      <div className="card-surface p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="roadmap-career"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Target Career
            </label>
            <select
              id="roadmap-career"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="input-field mt-1.5"
            >
              {careers.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="roadmap-months"
              className="block text-xs font-semibold uppercase tracking-wider text-[#6F675C]"
            >
              Plan Duration
            </label>
            <select
              id="roadmap-months"
              value={totalMonths}
              onChange={(e) => setTotalMonths(Number(e.target.value))}
              className="input-field mt-1.5"
            >
              {[3, 4, 5, 6].map((m) => (
                <option key={m} value={m}>
                  {m} Months ({weeklyHours} hrs/wk)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="btn-primary w-full text-sm"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Your Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {roadmap ? "Regenerate Roadmap" : "Generate AI Roadmap"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="btn-secondary shrink-0 py-1.5 px-3 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!roadmap || tasks.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <Route className="mx-auto h-10 w-10 text-[#B5603C]" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2E2A25]">
            No active roadmap yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6F675C]">
            Click &ldquo;Generate AI Roadmap&rdquo; above to create a month-by-month
            plan of tasks, projects, and milestones calibrated to your{" "}
            <strong>{weeklyHours} hrs/week</strong> study schedule.
          </p>
        </div>
      ) : (
        <>
          {/* Roadmap Summary & Overall Progress */}
          <div className="card-surface p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4F5E3F]">
                  Active Plan · {roadmap.weekly_hours} hrs/week
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#2E2A25]">
                  {roadmap.career_title} ({roadmap.total_months}-Month Plan)
                </h2>
              </div>
              <div className="text-right">
                <span className="font-serif text-2xl font-semibold text-[#B5603C]">
                  {progressPct}%
                </span>
                <p className="text-xs text-[#6F675C]">
                  {completedCount} of {tasks.length} items completed
                </p>
              </div>
            </div>

            {roadmap.overview && (
              <p className="mt-3 text-sm leading-relaxed text-[#6F675C]">
                {roadmap.overview}
              </p>
            )}

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
              <div
                className="h-full rounded-full bg-[#7D8F69] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Month by Month Cards */}
          <div className="space-y-5">
            {groupedByMonth.map(([monthNumber, group]) => {
              const monthDone = group.items.filter((i) => i.is_completed).length;
              const monthHours = group.items.reduce(
                (s, i) => s + i.estimated_hours,
                0
              );

              return (
                <section key={monthNumber} className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADFCB] pb-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                        Month {monthNumber}
                      </span>
                      <h3 className="mt-0.5 font-serif text-xl font-semibold text-[#2E2A25]">
                        {group.theme}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#6F675C]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        ~{monthHours} hrs total
                      </span>
                      <span className="rounded-full bg-[#EEF2E9] px-2.5 py-0.5 font-semibold text-[#4F5E3F]">
                        {monthDone}/{group.items.length} done
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {group.items.map((task) => (
                      <div
                        key={task.id}
                        className={`flex items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
                          task.is_completed
                            ? "border-[#C7D3BA] bg-[#EEF2E9]/60"
                            : "border-[#EADFCB] bg-[#FAF6EE]"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={togglingId === task.id}
                          onClick={() => handleToggleTask(task)}
                          aria-label={`Mark ${task.title} as ${
                            task.is_completed ? "incomplete" : "complete"
                          }`}
                          className="mt-0.5 shrink-0 text-[#B5603C] transition-transform hover:scale-105"
                        >
                          {task.is_completed ? (
                            <CheckCircle2 className="h-5 w-5 text-[#4F5E3F]" />
                          ) : (
                            <Circle className="h-5 w-5 text-[#8C8377]" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                task.task_type === "milestone"
                                  ? "bg-[#B5603C] text-[#FFFDF8]"
                                  : task.task_type === "project"
                                  ? "bg-[#EEF2E9] text-[#4F5E3F]"
                                  : "bg-[#FFFDF8] border border-[#EADFCB] text-[#6F675C]"
                              }`}
                            >
                              {task.task_type}
                            </span>
                            {task.skill_tag && (
                              <span className="text-[11px] font-medium text-[#6F675C]">
                                {task.skill_tag}
                              </span>
                            )}
                            <span className="text-[11px] text-[#6F675C]">
                              · {task.estimated_hours} hrs
                            </span>
                          </div>

                          <h4
                            className={`mt-1.5 text-sm font-semibold ${
                              task.is_completed
                                ? "line-through text-[#6F675C]"
                                : "text-[#2E2A25]"
                            }`}
                          >
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#6F675C]">
                              {task.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
