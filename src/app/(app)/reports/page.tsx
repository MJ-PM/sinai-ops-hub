"use client";

import { useMemo } from "react";
import { ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ExpiryBadge, RiskBadge, ServiceBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExportActions } from "@/components/export-actions";
import { calculateAge, formatDate } from "@/lib/utils";
import {
  buildDashboardStats,
  buildExpiryItems,
  staffComplianceRows,
  statusFor,
} from "@/lib/domain";
import { buildSeed } from "@/lib/seed";
import { applyRenewalsToBundle, useDemoOverrides } from "@/lib/demo-store";

export default function ReportsPage() {
  const overrides = useDemoOverrides();

  const { stats, compliance, expiry, bundle } = useMemo(() => {
    const b = applyRenewalsToBundle(buildSeed(), overrides);
    return {
      bundle: b,
      stats: buildDashboardStats(b),
      compliance: staffComplianceRows(b),
      expiry: buildExpiryItems(b),
    };
  }, [overrides]);

  const tone =
    stats.overallCompliance >= 90 ? "ok" : stats.overallCompliance >= 75 ? "warn" : "bad";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center gap-2 text-brand-700">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-heading text-lg font-semibold text-heading">
              CQC audit readiness
            </h2>
          </div>
          <div className="mt-4 flex items-end gap-4">
            <span className="font-heading text-5xl font-semibold text-heading">
              {stats.overallCompliance}%
            </span>
            <div className="mb-1.5 flex-1">
              <Progress value={stats.overallCompliance} tone={tone} className="h-3" />
              <p className="mt-2 text-sm text-slate-brand">
                {stats.overdueCount} overdue · {stats.expiringCount} expiring soon ·{" "}
                {stats.validCount} valid, across {stats.totalTracked} tracked items
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-brand">
            One consolidated file for inspectors and for your own governance -
            staff DBS, right-to-work and NMC registrations, training and clinical
            competencies, client care-plan and risk-assessment reviews, and policy
            renewal dates. Export the summary as a branded PDF or the full detail
            pack as Excel.
          </p>
        </Card>

        <Card className="flex flex-col justify-center p-6">
          <CardTitle className="text-base">Export</CardTitle>
          <p className="mt-1 text-xs text-slate-brand">
            PDF is formatted for sharing with the CQC, local authority or board.
            Excel includes every tab for internal use.
          </p>
          <div className="mt-4">
            <ExportActions
              stats={stats}
              compliance={compliance}
              expiry={expiry}
              clients={bundle.clients}
              policies={bundle.policies}
            />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff file readiness</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Staff member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>DBS</TableHead>
                <TableHead>Right to work</TableHead>
                <TableHead>NMC</TableHead>
                <TableHead>Training</TableHead>
                <TableHead>Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {compliance.map((r) => (
                <TableRow key={r.staff.id}>
                  <TableCell>
                    <span className="font-semibold text-heading">
                      {r.staff.firstName} {r.staff.lastName}
                    </span>
                    <span className="block text-xs text-slate-brand">
                      {r.staff.employeeId}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-brand">{r.staff.role}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="mr-2 text-slate-brand">{formatDate(r.staff.dbsExpiry)}</span>
                    <ExpiryBadge status={statusFor(r.staff.dbsExpiry)} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {r.staff.rightToWorkExpiry ? (
                      <>
                        <span className="mr-2 text-slate-brand">
                          {formatDate(r.staff.rightToWorkExpiry)}
                        </span>
                        <ExpiryBadge status={statusFor(r.staff.rightToWorkExpiry)} />
                      </>
                    ) : (
                      <span className="text-xs text-slate-brand/70">n/a</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {r.staff.nmcPin ? (
                      <>
                        <span className="mr-2 text-slate-brand">{r.staff.nmcPin}</span>
                        {r.staff.nmcExpiry && <ExpiryBadge status={statusFor(r.staff.nmcExpiry)} />}
                      </>
                    ) : (
                      <span className="text-xs text-slate-brand/70">n/a</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-slate-brand">
                    {r.valid}/{r.tracked} valid
                    {r.overdue > 0 && (
                      <span className="ml-1 font-semibold text-bad">· {r.overdue} overdue</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge tone={r.score >= 90 ? "ok" : r.score >= 75 ? "warn" : "bad"}>
                      {r.score}%
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Client care plan &amp; risk assessment reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Client</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Complexity</TableHead>
                <TableHead>Care plan review</TableHead>
                <TableHead>Risk assessment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bundle.clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <span className="font-semibold text-heading">
                      {c.firstName} {c.lastName}
                    </span>
                    <span className="block text-xs text-slate-brand">
                      {c.clientReference} · {calculateAge(c.dateOfBirth)} yrs
                    </span>
                  </TableCell>
                  <TableCell>
                    <ServiceBadge service={c.serviceType} />
                  </TableCell>
                  <TableCell>
                    <RiskBadge level={c.riskLevel} />
                  </TableCell>
                  <TableCell className="max-w-48">
                    <div className="flex flex-wrap gap-1">
                      {c.careFlags.slice(0, 2).map((f) => (
                        <Badge key={f} tone="rose">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="mr-2 text-slate-brand">
                      {formatDate(c.carePlanNextReview)}
                    </span>
                    <ExpiryBadge status={statusFor(c.carePlanNextReview)} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="mr-2 text-slate-brand">
                      {formatDate(c.riskAssessmentNextReview)}
                    </span>
                    <ExpiryBadge status={statusFor(c.riskAssessmentNextReview)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Policy review register</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Policy</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Last review</TableHead>
                <TableHead>Next review</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bundle.policies.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-semibold text-heading">{p.title}</TableCell>
                  <TableCell className="text-slate-brand">{p.category}</TableCell>
                  <TableCell className="text-slate-brand">{p.version}</TableCell>
                  <TableCell className="text-slate-brand">{p.owner}</TableCell>
                  <TableCell className="whitespace-nowrap text-slate-brand">
                    {formatDate(p.lastReview)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-slate-brand">
                    {formatDate(p.nextReview)}
                  </TableCell>
                  <TableCell>
                    <ExpiryBadge status={statusFor(p.nextReview)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
