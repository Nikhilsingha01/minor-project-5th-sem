"use client";

import Link from "next/link";
import { useState } from "react";
import { Compass, Menu, X, LogOut, LayoutDashboard } from "lucide-react";

interface NavbarProps {
  userEmail?: string | null;
}

export function Navbar({ userEmail }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EADFCB] bg-[#FAF6EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#2E2A25] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B5603C] text-[#FFFDF8] shadow-xs">
            <Compass className="h-5 w-5" />
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight sm:text-xl">
            AI Career Guidance
          </span>
        </Link>

        <nav className="hidden items-center gap-7 whitespace-nowrap text-sm font-medium text-[#6F675C] md:flex">
          <Link href="/#how-it-works" className="transition-colors hover:text-[#2E2A25]">
            How it works
          </Link>
          <Link href="/#features" className="transition-colors hover:text-[#2E2A25]">
            Features
          </Link>
          <Link href="/explore" className="transition-colors hover:text-[#2E2A25]">
            Careers
          </Link>
          <Link href="/#faq" className="transition-colors hover:text-[#2E2A25]">
            FAQ
          </Link>
        </nav>

        <div className="hidden shrink-0 items-center gap-3 whitespace-nowrap md:flex">
          {userEmail ? (
            <>
              <Link href="/dashboard" className="btn-secondary text-sm py-2 px-3.5">
                <LayoutDashboard className="h-4 w-4 text-[#B5603C]" />
                Dashboard
              </Link>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6F675C] transition-colors hover:bg-[#F3ECDF] hover:text-[#2E2A25]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-[#2E2A25] transition-colors hover:bg-[#F3ECDF]"
              >
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary text-sm py-2 px-4">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-[#EADFCB] bg-[#FFFDF8] p-2 text-[#2E2A25] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EADFCB] bg-[#FFFDF8] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#2E2A25]">
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-[#F3ECDF]"
            >
              How it works
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-[#F3ECDF]"
            >
              Features
            </Link>
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-[#F3ECDF]"
            >
              Explore Careers
            </Link>
            <Link
              href="/#faq"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-1.5 hover:bg-[#F3ECDF]"
            >
              FAQ
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#EADFCB] pt-3">
              {userEmail ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary text-center text-sm"
                  >
                    Open Dashboard
                  </Link>
                  <form action="/auth/signout" method="post">
                    <button type="submit" className="btn-secondary w-full text-sm">
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary text-center text-sm"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary text-center text-sm"
                  >
                    Get started free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
