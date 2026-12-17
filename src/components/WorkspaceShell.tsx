"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  FileDown,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  Route,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";

interface WorkspaceShellProps {
  userEmail: string | null | undefined;
  isAdmin?: boolean;
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/onboarding", label: "Profile Setup", icon: UserCheck },
      { href: "/assessment", label: "Assessment", icon: ClipboardCheck },
      { href: "/recommendations", label: "Top 5 Matches", icon: Sparkles },
      { href: "/explore", label: "Career Explorer", icon: Compass },
    ],
  },
  {
    label: "Readiness Plan",
    items: [
      { href: "/skill-gap", label: "Skill Gap Radar", icon: BarChart3 },
      { href: "/roadmap", label: "Roadmap", icon: Route },
      { href: "/resources", label: "Learning Resources", icon: BookOpen },
    ],
  },
  {
    label: "Practice & Output",
    items: [
      { href: "/resume", label: "Resume Analyzer", icon: FileSearch },
      { href: "/interview", label: "Mock Interview", icon: Mic },
      { href: "/mentor", label: "AI Mentor Chat", icon: MessageSquare },
      { href: "/report", label: "PDF Report", icon: FileDown },
    ],
  },
  {
    label: "Account",
    items: [{ href: "/settings", label: "Settings", icon: Settings }],
  },
];

export function WorkspaceShell({
  userEmail,
  isAdmin = false,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderLinks = (onSelect?: () => void) => (
    <div className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#6F675C]">
            {group.label}
          </p>
          <ul className="mt-2 space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onSelect}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#F6EAE3] text-[#B5603C]"
                        : "text-[#2E2A25] hover:bg-[#F3ECDF]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[#B5603C]" : "text-[#6F675C]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {isAdmin && (
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#6F675C]">
            Administration
          </p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link
                href="/admin"
                onClick={onSelect}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  pathname.startsWith("/admin")
                    ? "bg-[#F6EAE3] text-[#B5603C]"
                    : "text-[#2E2A25] hover:bg-[#F3ECDF]"
                }`}
              >
                <Shield className="h-4 w-4 shrink-0 text-[#B5603C]" />
                <span>Admin Panel</span>
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#2E2A25]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#EADFCB] bg-[#FAF6EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center justify-center rounded-xl border border-[#EADFCB] bg-[#FFFDF8] p-2 text-[#2E2A25] lg:hidden"
              aria-label="Open workspace navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#B5603C] text-[#FFFDF8]">
                <Compass className="h-4 w-4" />
              </span>
              <span className="font-serif text-lg font-semibold tracking-tight">
                AI Career Guidance
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {userEmail && (
              <span className="hidden text-xs text-[#6F675C] sm:inline">
                {userEmail}
              </span>
            )}
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADFCB] bg-[#FFFDF8] px-3 py-1.5 text-xs font-medium text-[#2E2A25] transition-colors hover:bg-[#F3ECDF]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#6F675C]" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#2E2A25]/35"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[#EADFCB] bg-[#FFFDF8] p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-serif text-base font-semibold">Workspace</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-[#6F675C] hover:bg-[#F3ECDF]"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Grid */}
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-7 sm:px-6 lg:px-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20 card-surface p-4">{renderLinks()}</div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
