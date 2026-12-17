import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CareerExplorerPreview } from "@/components/CareerExplorerPreview";
import type { CareerRecord } from "@/types/database";

export default async function ExplorePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("careers")
    .select("*")
    .eq("is_published", true)
    .order("title", { ascending: true });

  const careers = (data ?? []) as CareerRecord[];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EE] text-[#2E2A25]">
      <Navbar userEmail={user?.email} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B5603C]">
            Career Library
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2E2A25] sm:text-4xl">
            Explore {careers.length} Tech, Hybrid & Non-Tech Careers
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6F675C] sm:text-base">
            Filter by field or search by required skills. All pay and outlook figures
            are sourced from the U.S. Bureau of Labor Statistics Occupational Outlook
            Handbook.
          </p>
        </div>

        <div className="mt-8">
          <CareerExplorerPreview careers={careers} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
