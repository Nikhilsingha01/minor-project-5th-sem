import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#EADFCB] bg-[#FFFDF8]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#2E2A25]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B5603C] text-[#FFFDF8]">
                <Compass className="h-4 w-4" />
              </span>
              <span className="font-serif text-lg font-semibold">
                AI Career Guidance System
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6F675C]">
              A practical, structured workspace helping students and freshers uncover
              high-fit career paths, measure skill gaps honestly, and follow a steady
              weekly plan toward job readiness.
            </p>
            <p className="mt-4 rounded-xl border border-[#EADFCB] bg-[#FAF6EE] px-3.5 py-2.5 text-xs leading-relaxed text-[#6F675C]">
              <strong>Guidance notice:</strong> AI recommendations, ATS scores, and
              roadmap estimates are guidance tools — not guarantees of hiring or career
              outcomes. Market figures cite curated U.S. BLS Occupational Outlook
              Handbook data.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-sm font-semibold text-[#2E2A25]">Platform</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6F675C]">
              <li>
                <Link href="/#how-it-works" className="hover:text-[#2E2A25]">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#2E2A25]">
                  Core features
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-[#2E2A25]">
                  Career library
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#2E2A25]">
                  Frequently asked questions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-sm font-semibold text-[#2E2A25]">Account</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6F675C]">
              <li>
                <Link href="/signup" className="hover:text-[#2E2A25]">
                  Create free account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#2E2A25]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/forgot-password" className="hover:text-[#2E2A25]">
                  Reset password
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#2E2A25]">
                  Student dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#EADFCB] pt-6 text-xs text-[#6F675C] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AI Career Guidance System. Built for students and freshers.</p>
          <p>Server-side Gemini AI · Row-level secured Postgres</p>
        </div>
      </div>
    </footer>
  );
}
