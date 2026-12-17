"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import type { TaskRecord } from "@/types/database";

interface DashboardChartsProps {
  monthlyData: Array<{ month: string; completed: number; remaining: number }>;
  nextActions: TaskRecord[];
}

export function DashboardCharts({
  monthlyData,
  nextActions,
}: DashboardChartsProps) {
  const router = useRouter();
  const [actions, setActions] = useState<TaskRecord[]>(nextActions);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleAction(task: TaskRecord) {
    setBusyId(task.id);
    const nextVal = !task.is_completed;
    setActions((prev) =>
      prev.map((a) => (a.id === task.id ? { ...a, is_completed: nextVal } : a))
    );
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_completed: nextVal }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card-surface p-6 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
              Roadmap Progress by Month
            </h2>
            <p className="mt-1 text-xs text-[#6F675C]">
              Completed vs. remaining tasks across your active roadmap
            </p>
          </div>
          <Link
            href="/roadmap"
            className="text-xs font-semibold text-[#B5603C] hover:underline"
          >
            Open roadmap
          </Link>
        </div>

        {monthlyData.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-8 text-center">
            <p className="text-sm text-[#6F675C]">
              Generate your roadmap to see month-by-month progress charts here.
            </p>
            <Link href="/roadmap" className="btn-primary mt-4 text-xs">
              Generate Roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADFCB" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#6F675C", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#6F675C", fontSize: 12 }}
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
                <Bar
                  dataKey="completed"
                  name="Completed"
                  stackId="a"
                  fill="#7D8F69"
                  radius={[0, 0, 4, 4]}
                />
                <Bar
                  dataKey="remaining"
                  name="Remaining"
                  stackId="a"
                  fill="#EADFCB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card-surface p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
            Next 3 Actions
          </h2>
          <Link
            href="/roadmap"
            className="text-xs font-semibold text-[#B5603C] hover:underline"
          >
            View all
          </Link>
        </div>

        {actions.length === 0 ? (
          <div className="mt-5 space-y-3 text-sm text-[#6F675C]">
            <p>Start with these setup steps to unlock your personalized actions:</p>
            <Link
              href="/onboarding"
              className="flex items-center justify-between rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-3 text-xs font-medium text-[#2E2A25] hover:bg-[#F3ECDF]"
            >
              <span>1. Complete profile & study hours</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#B5603C]" />
            </Link>
            <Link
              href="/assessment"
              className="flex items-center justify-between rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-3 text-xs font-medium text-[#2E2A25] hover:bg-[#F3ECDF]"
            >
              <span>2. Take career assessment</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#B5603C]" />
            </Link>
            <Link
              href="/roadmap"
              className="flex items-center justify-between rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-4 py-3 text-xs font-medium text-[#2E2A25] hover:bg-[#F3ECDF]"
            >
              <span>3. Generate monthly roadmap</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#B5603C]" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {actions.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-3.5"
              >
                <button
                  type="button"
                  disabled={busyId === task.id}
                  onClick={() => toggleAction(task)}
                  aria-label={`Toggle ${task.title}`}
                  className="mt-0.5 shrink-0"
                >
                  {task.is_completed ? (
                    <CheckCircle2 className="h-5 w-5 text-[#4F5E3F]" />
                  ) : (
                    <Circle className="h-5 w-5 text-[#B5603C]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6F675C]">
                    Month {task.month_number} · {task.task_type} ·{" "}
                    {task.estimated_hours}h
                  </p>
                  <p
                    className={`mt-0.5 text-sm font-medium ${
                      task.is_completed
                        ? "line-through text-[#6F675C]"
                        : "text-[#2E2A25]"
                    }`}
                  >
                    {task.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
