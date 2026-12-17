import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Route,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SetTargetCareerButton } from "@/components/SetTargetCareerButton";
import type { CareerRecord } from "@/types/database";

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const [{ data: authData }, { data: careerData }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("careers")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle(),
  ]);

  if (!careerData) {
    notFound();
  }

  const career = careerData as CareerRecord;
  const user = authData.user;
  let isCurrentTarget = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("chosen_career_id")
      .eq("id", user.id)
      .maybeSingle();
    isCurrentTarget = profile?.chosen_career_id === career.id;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EE] text-[#2E2A25]">
      <Navbar userEmail={user?.email} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6F675C] hover:text-[#2E2A25]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Career Explorer
        </Link>

        <div className="card-surface mt-5 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 border-b border-[#EADFCB] pb-6 md:flex-row md:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                    career.field_type === "tech"
                      ? "bg-[#F6EAE3] text-[#B5603C]"
                      : career.field_type === "hybrid"
                      ? "bg-[#EEF2E9] text-[#4F5E3F]"
                      : "bg-[#F3ECDF] text-[#2E2A25]"
                  }`}
                >
                  {career.field_type}
                </span>
                <span className="text-xs font-medium text-[#6F675C]">
                  {career.category}
                </span>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold text-[#2E2A25] sm:text-4xl">
                {career.title}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#6F675C]">
                {career.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col">
              <SetTargetCareerButton
                careerSlug={career.slug}
                isCurrentTarget={isCurrentTarget}
                isSignedIn={Boolean(user)}
              />
              <Link
                href={
                  user
                    ? `/skill-gap?career=${encodeURIComponent(career.slug)}`
                    : `/login?next=${encodeURIComponent(
                        `/skill-gap?career=${career.slug}`
                      )}`
                }
                className="btn-secondary text-sm"
              >
                <BarChart3 className="h-4 w-4 text-[#7D8F69]" />
                Check Skill Gap
              </Link>
              <Link
                href={
                  user
                    ? `/roadmap?career=${encodeURIComponent(career.slug)}`
                    : `/login?next=${encodeURIComponent(
                        `/roadmap?career=${career.slug}`
                      )}`
                }
                className="btn-secondary text-sm"
              >
                <Route className="h-4 w-4 text-[#B5603C]" />
                Build Roadmap
              </Link>
            </div>
          </div>

          {/* Market Data + Day-to-Day */}
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-5">
              <h2 className="font-serif text-lg font-semibold text-[#2E2A25]">
                What Day-to-Day Work Looks Like
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6F675C]">
                {career.day_to_day || career.summary}
              </p>
            </div>

            <div className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-5">
              <h2 className="font-serif text-lg font-semibold text-[#2E2A25]">
                Verified Market Reference
              </h2>
              <p className="mt-2 text-sm font-semibold text-[#2E2A25]">
                {career.entry_salary_range || "See official regional job boards"}
              </p>
              <p className="mt-1 text-sm text-[#6F675C]">
                {career.growth_outlook || "Steady demand across industries"}
              </p>
              {career.market_data_source && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[#6F675C]">
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#B5603C]" />
                  <span>
                    Source: {career.market_data_source} ({career.market_data_date})
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Required Skills */}
          <div className="mt-8">
            <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
              Required Skills & Target Proficiency
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {career.required_skills.map((skill) => (
                <div
                  key={skill.skill_name}
                  className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#2E2A25]">
                      {skill.skill_name}
                    </span>
                    <span className="rounded-full bg-[#FFFDF8] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#6F675C] border border-[#EADFCB]">
                      {skill.importance} · Level {skill.target_level}/5
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EADFCB]">
                    <div
                      className="h-full rounded-full bg-[#B5603C]"
                      style={{ width: `${(skill.target_level / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Challenges, First Steps, Education & Work Styles */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
                Concrete First Steps
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#2E2A25]">
                {career.first_steps.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7D8F69]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
                Honest Challenges
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#6F675C]">
                {career.challenges.map((challenge) => (
                  <li key={challenge} className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5603C]" />
                    <span>{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 grid gap-6 border-t border-[#EADFCB] pt-6 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-[#2E2A25]">
                <GraduationCap className="h-4 w-4 text-[#B5603C]" />
                Common Education Paths
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#6F675C]">
                {career.education_paths.map((path) => (
                  <li key={path}>• {path}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-[#2E2A25]">
                <Sparkles className="h-4 w-4 text-[#7D8F69]" />
                Best-Fit Work Styles
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {career.work_styles.map((style) => (
                  <span
                    key={style}
                    className="rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-3 py-1 text-xs font-medium text-[#2E2A25]"
                  >
                    {style}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
