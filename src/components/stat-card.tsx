import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  brand: { icon: "bg-brand-light text-brand-700", ring: "text-heading" },
  slate: { icon: "bg-brand-light text-slate-brand", ring: "text-heading" },
  bad: { icon: "bg-bad-bg text-bad", ring: "text-bad" },
  warn: { icon: "bg-warn-bg text-warn", ring: "text-warn" },
  ok: { icon: "bg-ok-bg text-ok", ring: "text-ok" },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "brand",
  hint,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: keyof typeof tones;
  hint?: string;
}) {
  const t = tones[tone];
  return (
    <div className="rounded-2xl border border-brand/15 bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
          {label}
        </p>
        <span className={cn("grid h-9 w-9 place-items-center rounded-lg", t.icon)}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className={cn("mt-2 font-heading text-3xl font-semibold", t.ring)}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-brand/90">{hint}</p>}
    </div>
  );
}