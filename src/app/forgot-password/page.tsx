"use client";

import Link from "next/link";
import { useState } from "react";
import { Compass, Loader2, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        }
      );
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setSent(true);
    } catch {
      setError("Could not send password reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6EE] px-4 py-12">
      <div className="card-surface w-full max-w-md p-7 sm:p-8">
        <div className="text-center">
          <Link
            href="/"
            className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#B5603C] text-[#FFFDF8]"
          >
            <Compass className="h-5 w-5" />
          </Link>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2E2A25]">
            Reset your password
          </h1>
          <p className="mt-1.5 text-sm text-[#6F675C]">
            Enter the email linked to your account and we will send a reset link.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#DFB8AA] bg-[#F6EAE3] px-3.5 py-3 text-sm text-[#7A351A]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="mt-6 rounded-xl border border-[#C7D3BA] bg-[#EEF2E9] p-5 text-sm text-[#354229]">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-[#4F5E3F]" />
              Reset email sent
            </div>
            <p className="mt-2 leading-relaxed">
              If an account exists for <strong>{email}</strong>, a password reset
              link has been sent. Open it to set a new password.
            </p>
            <Link href="/login" className="btn-secondary mt-4 w-full text-sm">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-[#2E2A25]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6F675C]" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="input-field pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending link...
                </>
              ) : (
                "Send reset link"
              )}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#6F675C]">
          Remembered your password?{" "}
          <Link href="/login" className="font-medium text-[#B5603C] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
