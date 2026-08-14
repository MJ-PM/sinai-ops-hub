"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  HeartHandshake,
  HeartPulse,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { ComplianceCharts } from "@/components/charts/compliance-charts";
import { ExpiryBadge, daysText } from "@/components/status-badge";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import {
  buildDashboardStats,
  buildExpiryItems,
  staffComplianceRows,
} from "@/lib/domain";
import { buildSeed } from "@/lib/seed";
import { applyRenewalsToBundle, useDemoOverrides } from "@/lib/demo-store";
import { SessionChanges } from "@/components/session-changes";

export default function DashboardPage() {
  const overrides = useDemoOverrides();

  const { stats, expiry, compliance, bundle } = useMemo(() => {
    const b = applyRenewalsToBundle(buildSeed(), overrides);
    return {
      bundle: b,
      stats: buildDashboardStats(b),
      expiry: buildExpiryItems(b),
      compliance: staffComplianceRows(b),
    };
  }, [overrides]);

  const attention = expiry.filter((i) => i.status !== "valid").slice(0, 9);
  const riskTeam = [...compliance].slice(0, 5);

  const serviceCounts = bundle.clients.reduce<Record<string, number>>((acc, c) => {
    acc[c.serviceType] = (acc[c.serviceType] ?? 0) + 1;
    return acc;
  }, {});

  const ownerHref = (ownerType: string, ownerId: string | null) =>
    ownerType === "staff" && ownerId
      ? `/staff/${ownerId}`
      : ownerType === "client" && ownerId
        ? `/clients/${ownerId}`
        : null;

  return (
    <div className="space-y-6">
      {stats.overdueCount > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-bad/30 bg-bad-bg px-5 py-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-bad" />
          <div className="flex-1">
            <p className="font-heading text-sm font-semibold text-bad">
              {stats.overdueCount} renewal items are overdue
            </p>
            <p className="mt-0.5 text-sm text-ink/80">
              {expiry
                .filter((i) => i.status === "overdue")
                .slice(0, 3)
                .map((i) => `• ${i.title} - ${i.ownerName}`)
                .join("  ")}
            </p>
          </div>
          <Link
            href="/expiry"
            className="inline-flex items-center gap-1 text-sm font-semibold text-bad hover:underline"
          >
            Review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <SessionChanges />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Clients"
          value={stats.activeClients}
          icon={HeartHandshake}
          tone="brand"
          hint="Across domiciliary, complex & supported living"
        />
        <StatCard
          label="Active Staff"
          value={stats.activeStaff}
          icon={Users}
          tone="slate"
          hint="RNs, care assistants & coordinators"
        />
        <StatCard
          label="Overdue Renewals"
          value={stats.overdueCount}
          icon={AlertTriangle}
          tone="bad"
          hint="DBS, NMC, training, reviews & policies"
        />
        <StatCard
          label="Expiring in 30 days"
          value={stats.expiringCount}
          icon={CalendarClock}
          tone="warn"
          hint="Book renewals before they lapse"
        />
      </div>

      <ComplianceCharts stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-brand/15 bg-surface shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5 pb-2">
            <div>
              <h3 className="font-heading text-base font-semibold text-heading">
                Needs attention now
              </h3>
              <p className="text-xs text-slate-brand">
                Pressing renewals across the whole service
              </p>
            </div>
            <Link
              href="/expiry"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              Full tracker <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="px-5 pb-5">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Item</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attention.map((item) => {
                  const href = ownerHref(item.ownerType, item.ownerId);
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-semibold text-heading">
                        {item.title}
                      </TableCell>
                      <TableCell className="text-slate-brand">{item.subType}</TableCell>
                      <TableCell>
                        {href ? (
                          <Link href={href} className="text-brand-700 hover:underline">
                            {item.ownerName}
                          </Link>
                        ) : (
                          item.ownerName
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-slate-brand">
                        {formatDate(item.expiresAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-slate-brand">
                        {daysText(item.daysLeft)}
                      </TableCell>
                      <TableCell>
                        <ExpiryBadge status={item.status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
                {attention.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-slate-brand">
                      Everything is up to date. Nice work.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-brand/15 bg-surface p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-brand-700" />
              <h3 className="font-heading text-base font-semibold text-heading">
                Care services snapshot
              </h3>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(serviceCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([svc, count]) => (
                  <Badge key={svc} tone="brand" className="px-3 py-1.5 text-sm">
                    {svc} · {count}
                  </Badge>
                ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-brand">
              CQC-regulated for Treatment of Disease, Disorder or Injury (TDDI) -
              nurse-led complex care in the community.
            </p>
          </div>

          <div className="rounded-2xl border border-brand/15 bg-surface p-5 shadow-sm">
            <h3 className="font-heading text-base font-semibold text-heading">
              Compliance watchlist
            </h3>
            <p className="text-xs text-slate-brand">
              Team members with the most overdue items
            </p>
            <div className="mt-4 space-y-4">
              {riskTeam.map((row) => (
                <div key={row.staff.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <Link
                      href={`/staff/${row.staff.id}`}
                      className="font-semibold text-heading hover:text-brand-700"
                    >
                      {row.staff.firstName} {row.staff.lastName}
                    </Link>
                    <span
                      className={
                        row.overdue > 0
                          ? "rounded-full bg-bad-bg px-2 py-0.5 text-xs font-bold text-bad"
                          : "rounded-full bg-ok-bg px-2 py-0.5 text-xs font-bold text-ok"
                      }
                    >
                      {row.overdue > 0 ? `${row.overdue} overdue` : "On track"}
                    </span>
                  </div>
                  <Progress
                    value={row.score}
                    tone={row.score >= 90 ? "brand" : row.score >= 75 ? "warn" : "bad"}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
