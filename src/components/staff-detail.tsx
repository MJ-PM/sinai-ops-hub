"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  IdCard,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Avatar } from "@/components/brand";
import { ExpiryBadge, daysText } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { daysLeft, statusFor } from "@/lib/domain";
import { complianceRowFor, useDemoOverrides } from "@/lib/demo-store";
import type { CareClient, StaffMember, TrainingCategory } from "@/lib/types";

function TrainingMatrix({
  staffId,
  category,
  rows,
}: {
  staffId: string;
  category: TrainingCategory;
  rows: { name: string; expiresAt: string; completedAt: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {category === "clinical" ? "Clinical & competency matrix" : "Core training matrix"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Training</TableHead>
              <TableHead>Completed</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((t) => (
              <TableRow key={`${staffId}-${t.name}`}>
                <TableCell className="font-semibold text-heading">{t.name}</TableCell>
                <TableCell className="whitespace-nowrap text-slate-brand">
                  {formatDate(t.completedAt)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-brand">
                  {formatDate(t.expiresAt)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-slate-brand">
                  {daysText(daysLeft(t.expiresAt))}
                </TableCell>
                <TableCell>
                  <ExpiryBadge status={statusFor(t.expiresAt)} />
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-slate-brand">
                  No {category} training on file.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function StaffDetail({
  id,
  seedStaff,
  seedClients,
}: {
  id: string;
  seedStaff: StaffMember | null;
  seedClients: CareClient[];
}) {
  const { addedStaff, addedClients } = useDemoOverrides();

  const staff = seedStaff ?? addedStaff.find((s) => s.id === id) ?? null;
  const clients = [...addedClients, ...seedClients];

  if (!staff) {
    return (
      <div className="space-y-6">
        <Link
          href="/staff"
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-brand hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Staff Centre
        </Link>
        <Card className="p-12 text-center text-sm text-slate-brand">
          Opening record…
        </Card>
      </div>
    );
  }

  const row = complianceRowFor(staff);
  const assignedClients = staff.assignedClientIds
    .map((cid) => clients.find((c) => c.id === cid))
    .filter((c): c is CareClient => Boolean(c));

  const coreTraining = staff.training.filter((t) => t.category === "core");
  const clinicalTraining = staff.training.filter((t) => t.category === "clinical");

  const complianceTone =
    row.score >= 90 ? "brand" : row.score >= 75 ? "warn" : "bad";

  return (
    <div className="space-y-6">
      <Link
        href="/staff"
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-brand hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Staff Centre
      </Link>

      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              firstName={staff.firstName}
              lastName={staff.lastName}
              className="h-16 w-16 text-xl"
            />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-heading">
                {staff.firstName} {staff.lastName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge tone="brand">{staff.role}</Badge>
                <Badge tone="slate">{staff.employmentType.replace("_", " · ")}</Badge>
                <span className="text-xs text-slate-brand">{staff.employeeId}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-brand">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" /> {staff.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" /> {staff.phone}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> {staff.address}
                </p>
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" /> Started {formatDate(staff.startDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-xl bg-brand-light p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-brand">
                Compliance score
              </span>
              <span className="font-heading text-2xl font-semibold text-brand-700">
                {row.score}%
              </span>
            </div>
            <Progress value={row.score} tone={complianceTone} className="mt-2" />
            <p className="mt-2 text-xs text-slate-brand">
              {row.valid} valid · {row.expiring} expiring · {row.overdue} overdue
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Registrations &amp; checks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-brand/10 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-heading">DBS Check</p>
                <p className="text-xs text-slate-brand">
                  Enhanced · expires {formatDate(staff.dbsExpiry)}
                </p>
              </div>
              <ExpiryBadge status={statusFor(staff.dbsExpiry)} />
            </div>
            {staff.rightToWorkExpiry && (
              <div className="flex items-center justify-between rounded-xl border border-brand/10 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-heading">Right to Work</p>
                  <p className="text-xs text-slate-brand">
                    Expires {formatDate(staff.rightToWorkExpiry)}
                  </p>
                </div>
                <ExpiryBadge status={statusFor(staff.rightToWorkExpiry)} />
              </div>
            )}
            {staff.nmcPin ? (
              <div className="flex items-center justify-between rounded-xl border border-brand/10 px-4 py-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-heading">
                    <IdCard className="h-3.5 w-3.5 text-brand-700" /> NMC Registration
                  </p>
                  <p className="text-xs text-slate-brand">
                    PIN {staff.nmcPin} · expires {formatDate(staff.nmcExpiry!)}
                  </p>
                </div>
                <ExpiryBadge status={statusFor(staff.nmcExpiry!)} />
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-brand/10 px-4 py-3">
                <p className="text-sm font-semibold text-heading">NMC Registration</p>
                <span className="text-xs text-slate-brand/70">Not applicable</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assigned clients ({assignedClients.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {assignedClients.map((c) => (
              <Link
                key={c.id}
                href={`/clients/${c.id}`}
                className="flex items-center justify-between rounded-xl border border-brand/10 px-4 py-3 transition-colors hover:bg-brand-light/50"
              >
                <div>
                  <p className="text-sm font-semibold text-heading">
                    {c.firstName} {c.lastName}
                  </p>
                  <p className="text-xs text-slate-brand">{c.clientReference}</p>
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {c.careFlags.slice(0, 2).map((f) => (
                    <Badge key={f} tone="rose">
                      {f}
                    </Badge>
                  ))}
                </div>
              </Link>
            ))}
            {assignedClients.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-brand">
                Not assigned to a permanent client caseload.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <TrainingMatrix staffId={staff.id} category="core" rows={coreTraining} />
        {clinicalTraining.length > 0 && (
          <TrainingMatrix staffId={staff.id} category="clinical" rows={clinicalTraining} />
        )}
      </div>
    </div>
  );
}
