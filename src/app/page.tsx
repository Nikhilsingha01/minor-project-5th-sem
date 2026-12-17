import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  MessageSquare,
  Mic,
  Route,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";
import type { CareerRecord } from "@/types/database";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Share your starting point",
    description:
      "Tell us your education, branch, current skills, interests, preferred work style, and realistic weekly study hours.",
  },
  {
    step: "02",
    title: "Take the guided assessment",
    description:
      "Answer structured questions on aptitude, interests, and work personality with saved progress at every step.",
  },
  {
    step: "03",
    title: "Inspect skill gaps & roadmap",
    description:
      "Compare your top 5 career matches, view your skill radar chart, and follow a month-by-month checklist built around your hours.",
  },
  {
    step: "04",
    title: "Become interview-ready",
    description:
      "Check your resume against ATS keywords, rehearse role-specific mock interviews, and consult your context-aware AI mentor.",
  },
];

const FEATURES = [
  {
    icon: ClipboardCheck,
    title: "Multi-Dimension Assessment",
    description:
      "Evaluates aptitude, interests, and personality traits to surface top 5 careers with honest reasons, challenges, and first steps.",
    accent: "bg-[#F6EAE3] text-[#B5603C]",
  },
  {
    icon: BarChart3,
    title: "Skill Gap Radar & Priorities",
    description:
      "Visualizes current vs. required skill levels for your target career and ranks exactly what to learn first.",
    accent: "bg-[#EEF2E9] text-[#4F5E3F]",
  },
  {
    icon: Route,
    title: "Study-Hour Roadmap",
    description:
      "Generates a month-by-month execution plan of tasks, projects, and milestones tailored to your weekly availability.",
    accent: "bg-[#F6EAE3] text-[#B5603C]",
  },
  {
    icon: FileSearch,
    title: "ATS Resume Analyzer",
    description:
      "Upload your PDF resume to receive a score, missing role keywords, and specific line-by-line improvement edits.",
    accent: "bg-[#EEF2E9] text-[#4F5E3F]",
  },
  {
    icon: Mic,
    title: "Role-Specific Mock Interviews",
    description:
      "Practice realistic fresher-level questions, submit typed answers, and get structured feedback with saved session history.",
    accent: "bg-[#F6EAE3] text-[#B5603C]",
  },
  {
    icon: MessageSquare,
    title: "Context-Aware AI Mentor",
    description:
      "Streaming career mentor that knows your profile, target role, and completed tasks, plus curated learning links.",
    accent: "bg-[#EEF2E9] text-[#4F5E3F]",
  },
];

export default async function LandingPage() {
  let userEmail: string | null | undefined = null;
  let careers: CareerRecord[] = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userEmail = user?.email;

      const { data: featuredCareers } = await supabase
        .from("careers")
        .select("*")
        .eq("is_published", true)
        .in("slug", [
          "software-developer",
          "product-manager",
          "financial-analyst",
          "data-scientist",
        ])
        .limit(4);

      careers = (featuredCareers ?? []) as CareerRecord[];
    } catch {
      careers = [];
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EE] text-[#2E2A25]">
      <Navbar userEmail={userEmail} />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EADFCB] bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-medium text-[#6F675C]">
                <Sparkles className="h-3.5 w-3.5 text-[#B5603C]" />
                Structured career clarity for students & freshers
              </div>

              <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#2E2A25] sm:text-5xl lg:text-[3.35rem]">
                Turn career uncertainty into a{" "}
                <span className="text-[#B5603C]">clear, measurable plan.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6F675C] sm:text-lg">
                Discover where your aptitude and interests fit across 22+ tech and
                non-tech careers, pinpoint your exact skill gaps, and follow a calm,
                week-by-week roadmap until you are ready to interview.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={userEmail ? "/dashboard" : "/signup"}
                  className="btn-primary px-6 py-3 text-base"
                >
                  {userEmail ? "Go to Dashboard" : "Start Free Assessment"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/explore" className="btn-secondary px-6 py-3 text-base">
                  <Briefcase className="h-4 w-4 text-[#7D8F69]" />
                  Explore 22+ Careers
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#6F675C]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7D8F69]" />
                  Tech & non-tech paths
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#7D8F69]" />
                  Curated BLS market sources
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#7D8F69]" />
                  Private row-level secured data
                </span>
              </div>
            </div>

            {/* Editorial Preview Card */}
            <div className="lg:col-span-5">
              <div className="card-surface p-6 sm:p-7">
                <div className="flex items-center justify-between border-b border-[#EADFCB] pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#6F675C]">
                      Sample Readiness Snapshot
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#2E2A25]">
                      Data Analyst Track
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#EEF2E9] px-3 py-1 text-xs font-semibold text-[#4F5E3F]">
                    86% Match
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#2E2A25]">SQL & Databases</span>
                      <span className="text-[#6F675C]">Level 3 / 4</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
                      <div className="h-full w-3/4 rounded-full bg-[#7D8F69]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#2E2A25]">Data Visualization</span>
                      <span className="text-[#6F675C]">Level 2 / 4</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
                      <div className="h-full w-1/2 rounded-full bg-[#B5603C]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#2E2A25]">Business Communication</span>
                      <span className="text-[#6F675C]">Level 3 / 4</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3ECDF]">
                      <div className="h-full w-3/4 rounded-full bg-[#7D8F69]" />
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                    Next 2 Actions · 10 hrs/week plan
                  </p>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#2E2A25]">
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#B5603C]" />
                      Complete window-functions SQL practice set (4 hrs)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#7D8F69]" />
                      Build 1-page KPI dashboard case study from retail dataset (6 hrs)
                    </li>
                  </ul>
                </div>

                <p className="mt-4 text-[11px] text-[#6F675C]">
                  Guidance illustration — your real plan adapts to your assessment and hours.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-[#EADFCB] bg-[#FFFDF8] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                How It Works
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25] sm:text-4xl">
                Four calm steps from confusion to job-ready
              </h2>
              <p className="mt-3 text-base text-[#6F675C]">
                Built to replace scattered tabs and guesswork with one structured flow.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-6"
                >
                  <span className="font-serif text-2xl font-semibold text-[#B5603C]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-serif text-lg font-semibold text-[#2E2A25]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6F675C]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F5E3F]">
              Everything You Need
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25] sm:text-4xl">
              Purpose-built tools for every stage of preparation
            </h2>
            <p className="mt-3 text-base text-[#6F675C]">
              Every AI capability runs securely on the server with validated outputs,
              rate limits, and zero fabricated links or market statistics.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card-interactive p-6">
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#2E2A25]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6F675C]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Careers Preview */}
        {careers.length > 0 && (
          <section className="border-y border-[#EADFCB] bg-[#FFFDF8] py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
                    Curated Career Library
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25]">
                    Explore 22+ tech, hybrid & non-tech paths
                  </h2>
                </div>
                <Link href="/explore" className="btn-secondary text-sm">
                  <BookOpen className="h-4 w-4 text-[#B5603C]" />
                  Browse full library
                </Link>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {careers.map((career) => (
                  <div
                    key={career.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#EADFCB] bg-[#FAF6EE] p-5"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                          career.field_type === "tech"
                            ? "bg-[#F6EAE3] text-[#B5603C]"
                            : career.field_type === "hybrid"
                            ? "bg-[#EEF2E9] text-[#4F5E3F]"
                            : "bg-[#F3ECDF] text-[#2E2A25]"
                        }`}
                      >
                        {career.field_type}
                      </span>
                      <h3 className="mt-3 font-serif text-lg font-semibold text-[#2E2A25]">
                        {career.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#6F675C]">
                        {career.summary}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-[#EADFCB] pt-3 text-xs text-[#6F675C]">
                      <p className="font-medium text-[#2E2A25]">
                        {career.entry_salary_range}
                      </p>
                      <p className="mt-0.5 text-[11px]">
                        Source: {career.market_data_source} ({career.market_data_date})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
              FAQ
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25] sm:text-4xl">
              Common questions, honest answers
            </h2>
          </div>

          <div className="mt-10">
            <FaqAccordion />
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="card-surface flex flex-col items-start justify-between gap-6 bg-[#FFFDF8] p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-semibold text-[#2E2A25] sm:text-3xl">
                Ready to map out your next 6 months?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6F675C] sm:text-base">
                Create your free student account to complete onboarding, take the career
                assessment, and save your personalized preparation roadmap.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href={userEmail ? "/dashboard" : "/signup"}
                className="btn-primary px-6 py-3 text-sm sm:text-base"
              >
                {userEmail ? "Open Dashboard" : "Create Free Account"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
