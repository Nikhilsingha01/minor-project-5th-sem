"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import type { ProfileRecord } from "@/types/database";

interface SettingsViewProps {
  profile: ProfileRecord | null;
  email: string;
}

const EDUCATION_LEVELS = [
  "High School / 12th Grade",
  "Undergraduate (B.Tech / B.E. / B.Sc / B.Com / BBA / BA)",
  "Postgraduate (M.Tech / M.Sc / MBA / MCA)",
  "Recent Graduate / Fresher",
  "Diploma / Bootcamp / Self-Taught",
];

const WORK_STYLES = [
  "Deep Technical Builder",
  "Analytical & Research Oriented",
  "Collaborative Product & Strategy",
  "Creative & Communication Focused",
  "Structured Operations & People",
];

export function SettingsView({ profile, email }: SettingsViewProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [educationLevel, setEducationLevel] = useState(
    profile?.education_level || EDUCATION_LEVELS[1]
  );
  const [branch, setBranch] = useState(profile?.branch || "");
  const [graduationYear, setGraduationYear] = useState(
    profile?.graduation_year ?? 2026
  );
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(
    profile?.weekly_study_hours ?? 10
  );
  const [preferredWorkStyle, setPreferredWorkStyle] = useState(
    profile?.preferred_work_style || WORK_STYLES[0]
  );
  const [careerGoals, setCareerGoals] = useState(profile?.career_goals || "");

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaveMessage(null);
    setSaving(true);

    try {
      const res = await fetch("/api/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          education_level: educationLevel,
          branch: branch.trim() || "General",
          graduation_year: Number(graduationYear),
          weekly_study_hours: Number(weeklyStudyHours),
          preferred_work_style: preferredWorkStyle,
          career_goals: careerGoals.trim() || "Job readiness",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save settings.");
        return;
      }
      setSaveMessage("Profile settings updated.");
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    if (deleteConfirm !== "DELETE") {
      setDeleteError('Please type "DELETE" to confirm.');
      return;
    }

    setDeleteError(null);
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || "Unable to delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setDeleteError("Network error deleting account.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <form onSubmit={handleSave} className="card-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADFCB] pb-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2E2A25]">
              Profile & Study Preferences
            </h2>
            <p className="mt-0.5 text-xs text-[#6F675C]">
              Account email: {email}
            </p>
          </div>
          <Link href="/onboarding" className="btn-secondary text-xs">
            <UserCheck className="h-3.5 w-3.5 text-[#B5603C]" />
            Edit Skills & Interests
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-3 text-sm text-[#7A351A]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {saveMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-[#C7D3BA] bg-[#EEF2E9] px-4 py-3 text-sm text-[#354229]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4F5E3F]" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="mb-1.5 block text-xs font-medium">
              Full name
            </label>
            <input
              id="s-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="s-year" className="mb-1.5 block text-xs font-medium">
              Graduation year
            </label>
            <input
              id="s-year"
              type="number"
              min={1990}
              max={2035}
              value={graduationYear}
              onChange={(e) => setGraduationYear(Number(e.target.value))}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-edu" className="mb-1.5 block text-xs font-medium">
              Education level
            </label>
            <select
              id="s-edu"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="input-field"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="s-branch" className="mb-1.5 block text-xs font-medium">
              Branch / Major
            </label>
            <input
              id="s-branch"
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-style" className="mb-1.5 block text-xs font-medium">
              Preferred work style
            </label>
            <select
              id="s-style"
              value={preferredWorkStyle}
              onChange={(e) => setPreferredWorkStyle(e.target.value)}
              className="input-field"
            >
              {WORK_STYLES.map((ws) => (
                <option key={ws} value={ws}>
                  {ws}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="s-hours" className="mb-1.5 block text-xs font-medium">
              Weekly study hours ({weeklyStudyHours} hrs/wk)
            </label>
            <input
              id="s-hours"
              type="number"
              min={1}
              max={60}
              value={weeklyStudyHours}
              onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="s-goals" className="mb-1.5 block text-xs font-medium">
            Career goals
          </label>
          <textarea
            id="s-goals"
            rows={3}
            value={careerGoals}
            onChange={(e) => setCareerGoals(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary text-sm">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>

      {/* Assessment Actions */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#2E2A25]">
            Career Assessment
          </h2>
          <p className="mt-1 text-xs text-[#6F675C]">
            Interests or goals shifted? Retake the 15-question assessment anytime.
          </p>
        </div>
        <Link href="/assessment?retake=1" className="btn-secondary text-sm">
          <RefreshCw className="h-4 w-4 text-[#B5603C]" />
          Retake Assessment
        </Link>
      </div>

      {/* Delete Account */}
      <div className="card-surface border-[#DFB8AA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#7A351A]">
              Delete Account & All Data
            </h2>
            <p className="mt-1 text-xs text-[#6F675C]">
              Permanently erases your profile, assessments, roadmaps, uploaded PDFs,
              mock interviews, and mentor chats. This cannot be undone.
            </p>
          </div>
          {!deleteOpen && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-4 py-2 text-xs font-semibold text-[#7A351A] hover:bg-[#EED8CE]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Account
            </button>
          )}
        </div>

        {deleteOpen && (
          <form
            onSubmit={handleDeleteAccount}
            className="mt-5 rounded-xl border border-[#DFB8AA] bg-[#FAF6EE] p-4 space-y-3"
          >
            {deleteError && (
              <p className="text-xs font-medium text-[#7A351A]">{deleteError}</p>
            )}
            <label
              htmlFor="confirm-delete"
              className="block text-xs font-medium text-[#2E2A25]"
            >
              Type <strong>DELETE</strong> below to permanently delete your account:
            </label>
            <input
              id="confirm-delete"
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="input-field max-w-xs"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={deleting || deleteConfirm !== "DELETE"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9A3412] px-4 py-2 text-xs font-semibold text-[#FFFDF8] disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteConfirm("");
                  setDeleteError(null);
                }}
                className="btn-secondary py-2 px-3 text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
