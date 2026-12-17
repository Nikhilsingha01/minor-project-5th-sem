"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Target } from "lucide-react";

interface SetTargetCareerButtonProps {
  careerSlug: string;
  isCurrentTarget: boolean;
  isSignedIn: boolean;
}

export function SetTargetCareerButton({
  careerSlug,
  isCurrentTarget,
  isSignedIn,
}: SetTargetCareerButtonProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(isCurrentTarget);

  async function handleClick() {
    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent(`/explore/${careerSlug}`)}`);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/recommendations/choose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerSlug }),
      });
      if (res.ok) {
        setSelected(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button"
      disabled={saving || selected}
      onClick={handleClick}
      className={selected ? "btn-secondary text-sm" : "btn-primary text-sm"}
    >
      {saving ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : selected ? (
        <>
          <CheckCircle2 className="h-4 w-4 text-[#7D8F69]" />
          Active Target Career
        </>
      ) : (
        <>
          <Target className="h-4 w-4" />
          Set as Target Career
        </>
      )}
    </button>
  );
}
