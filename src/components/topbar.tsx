"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { renewalsAwareOverdueCount, useDemoOverrides } from "@/lib/demo-store";

const TITLES: Record<string, { title: string; sub: string }> = {
  "/dashboard": { title: "Operations Dashboard", sub: "At-a-glance compliance and activity overview" },
  "/staff": { title: "Staff Centre", sub: "Personnel records, DBS, NMC and training matrix" },
  "/clients": { title: "Client Centre", sub: "Care plans, reviews, risk assessments and service types" },
  "/expiry": { title: "Expiry & Compliance Tracker", sub: "Every renewal date, overdue and upcoming, in one place" },
  "/reports": { title: "Audit & Reports", sub: "CQC readiness summary with PDF and Excel exports" },
};

export function Topbar({ dateLabel }: { dateLabel: string }) {
  const pathname = usePathname();
  const meta = TITLES[pathname] ?? TITLES["/dashboard"];
  const overrides = useDemoOverrides();
  const alertCount = useMemo(() => renewalsAwareOverdueCount(overrides), [overrides]);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-brand/15 bg-background/90 px-6 py-4 backdrop-blur lg:px-8">
      <div>
        <h1 className="font-heading text-xl font-semibold text-heading">
          {meta.title}
        </h1>
        <p className="text-xs text-slate-brand">{meta.sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <span className="hidden rounded-lg border border-brand/20 bg-surface px-3 py-1.5 text-xs font-semibold text-slate-brand md:block">
          {dateLabel}
        </span>
        {alertCount > 0 ? (
          <span className="relative grid h-9 w-9 place-items-center rounded-lg border border-brand/20 bg-surface text-slate-brand">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[10px] font-bold text-white">
              {alertCount}
            </span>
          </span>
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-brand/20 bg-surface text-slate-brand">
            <Bell className="h-4 w-4" />
          </span>
        )}
      </div>
    </header>
  );
}