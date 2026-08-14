import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "ok" | "warn" | "bad" | "brand" | "rose" | "slate";

const tones: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-brand",
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  brand: "bg-brand-light text-brand-700",
  rose: "bg-rose-light text-rose-brand",
  slate: "bg-brand-light text-slate-brand",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
