import Link from "next/link";
import { ArrowLeft, GitCompare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { CareerRecord } from "@/types/database";

export default async function CompareCareersPage({
  searchParams,
}: {
  searchParams: Promise<{ slugs?: string }>;
}) {
  const params = await searchParams;
  const slugList = (params.slugs || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let careers: CareerRecord[] = [];
  if (slugList.length > 0) {
    const { data } = await supabase
      .from("careers")
      .select("*")
      .eq("is_published", true)
      .in("slug", slugList);
    const map = new Map(((data ?? []) as CareerRecord[]).map((c) => [c.slug, c]));
    careers = slugList
      .map((slug) => map.get(slug))
      .filter((c): c is CareerRecord => Boolean(c));
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EE] text-[#2E2A25]">
      <Navbar userEmail={user?.email} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6F675C] hover:text-[#2E2A25]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Career Explorer
        </Link>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
            Side-by-Side Comparison
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2E2A25]">
            Compare Careers
          </h1>
        </div>

        {careers.length === 0 ? (
          <div className="card-surface mt-8 p-10 text-center">
            <GitCompare className="mx-auto h-10 w-10 text-[#6F675C]" />
            <h2 className="mt-3 font-serif text-xl font-semibold text-[#2E2A25]">
              Select up to 3 careers to compare
            </h2>
            <p className="mt-1.5 text-sm text-[#6F675C]">
              Go back to Career Explorer and click the Compare button on 2 or 3 cards.
            </p>
            <Link href="/explore" className="btn-primary mt-5 text-sm">
              Choose Careers
            </Link>
          </div>
        ) : (
          <div className="card-surface mt-8 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EADFCB] bg-[#FAF6EE]">
                  <th className="w-44 p-4 font-serif text-xs font-semibold uppercase tracking-wider text-[#6F675C]">
                    Dimension
                  </th>
                  {careers.map((career) => (
                    <th key={career.id} className="p-4 align-top">
                      <span className="inline-block rounded-full bg-[#F6EAE3] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#B5603C]">
                        {career.field_type}
                      </span>
                      <Link
                        href={`/explore/${career.slug}`}
                        className="mt-1.5 block font-serif text-lg font-semibold text-[#2E2A25] hover:text-[#B5603C]"
                      >
                        {career.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADFCB]">
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">Category</td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4">
                      {c.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">Summary</td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4 text-[#6F675C]">
                      {c.summary}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">Core Skills</td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {c.required_skills.map((s) => (
                          <span
                            key={s.skill_name}
                            className="rounded-lg border border-[#EADFCB] bg-[#FAF6EE] px-2 py-0.5 text-xs"
                          >
                            {s.skill_name} (L{s.target_level})
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">
                    Market Pay (All Levels)
                  </td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4 font-medium text-[#2E2A25]">
                      {c.entry_salary_range || "—"}
                      {c.market_data_source && (
                        <span className="mt-1 block text-[11px] font-normal text-[#6F675C]">
                          {c.market_data_source} ({c.market_data_date})
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">Growth Outlook</td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4 text-[#6F675C]">
                      {c.growth_outlook || "—"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">
                    Key Challenges
                  </td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4">
                      <ul className="space-y-1.5 text-xs text-[#6F675C]">
                        {c.challenges.map((ch) => (
                          <li key={ch}>• {ch}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[#6F675C]">
                    Education Paths
                  </td>
                  {careers.map((c) => (
                    <td key={c.id} className="p-4">
                      <ul className="space-y-1 text-xs text-[#6F675C]">
                        {c.education_paths.map((ep) => (
                          <li key={ep}>• {ep}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
