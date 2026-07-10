"use client";

import { Check, Save } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function FeedbackToast({
  message,
  visible,
}: {
  message: string;
  visible: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 right-6 z-50 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div className="flex items-center gap-2.5 rounded-xl border border-[#cdbf6a]/40 bg-[#151820] px-4 py-3 shadow-2xl shadow-black/40">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#cdbf6a]/20">
          <Check className="h-4 w-4 text-[#cdbf6a]" />
        </span>
        <span className="text-sm font-medium text-white">{message}</span>
      </div>
    </div>
  );
}

export function useSaveFeedback(durationMs = 2800) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = useCallback(
    (message: string) => {
      setFeedback(message);
    },
    []
  );

  useEffect(() => {
    if (!feedback) {
      return;
    }

    const timer = window.setTimeout(() => setFeedback(null), durationMs);
    return () => window.clearTimeout(timer);
  }, [feedback, durationMs]);

  return { feedback, showFeedback };
}

type SaveButtonProps = {
  label: string;
  savedLabel?: string;
  onSave: () => boolean;
  disabled?: boolean;
};

export function SaveButton({
  label,
  savedLabel = "Saved!",
  onSave,
  disabled = false,
}: SaveButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) {
      return;
    }

    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const handleClick = () => {
    const didSave = onSave();
    if (didSave) {
      setSaved(true);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || saved}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
        saved
          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
          : "bg-[#cdbf6a] text-black hover:bg-[#e2d68b]"
      } disabled:cursor-default`}
    >
      {saved ? (
        <>
          <Check className="h-4 w-4" />
          {savedLabel}
        </>
      ) : (
        <>
          <Save className="h-4 w-4" />
          {label}
        </>
      )}
    </button>
  );
}

export function SaveStatus({ dirty, saved }: { dirty: boolean; saved: boolean }) {
  if (saved) {
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <Check className="h-3.5 w-3.5" />
        All changes saved
      </p>
    );
  }

  if (dirty) {
    return (
      <p className="text-xs font-medium text-amber-300/90">
        Unsaved changes — click save when ready
      </p>
    );
  }

  return (
    <p className="text-xs text-white/40">No unsaved changes</p>
  );
}
