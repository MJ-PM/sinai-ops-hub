"use client";

import Link from "next/link";
import { ArrowLeft, Activity, MapPin, Phone, ShieldAlert, Stethoscope } from "lucide-react";
import { Avatar } from "@/components/brand";
import { ExpiryBadge, RiskBadge, ServiceBadge, daysText } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateAge, formatDate } from "@/lib/utils";
import { daysLeft, statusFor } from "@/lib/domain";
import { useDemoOverrides } from "@/lib/demo-store";
import type { CareClient, StaffMember } from "@/lib/types";

export function ClientDetail({
  id,
  seedClient,
  seedStaff,
}: {
  id: string;
  seedClient: CareClient | null;
  seedStaff: StaffMember[];
}) {
  const { addedClients, addedStaff } = useDemoOverrides();

  const client = seedClient ?? addedClients.find((c) => c.id === id) ?? null;
  const staffPool = [...addedStaff, ...seedStaff];

  if (!client) {
    return (
      <div className="space-y-6">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-brand hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Client Centre
        </Link>
        <Card className="p-12 text-center text-sm text-slate-brand">
          Opening record…
        </Card>
      </div>
    );
  }

  const team = client.assignedStaffIds
    .map((sid) => staffPool.find((s) => s.id === sid))
    .filter((s): s is StaffMember => Boolean(s));

  return (
    <div className="space-y-6">
      <Link
        href="/clients"
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-brand hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Client Centre
      </Link>

      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar
              firstName={client.firstName}
              lastName={client.lastName}
              className="h-16 w-16 text-xl"
            />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-heading">
                {client.firstName} {client.lastName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <ServiceBadge service={client.serviceType} />
                <RiskBadge level={client.riskLevel} />
                <Badge tone={client.status === "active" ? "ok" : "warn"}>
                  {client.status === "active" ? "Active" : "On hold"}
                </Badge>
                <span className="text-xs text-slate-brand">{client.clientReference}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-brand">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> {client.address}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" /> {client.phone} · {client.gpPractice}
                </p>
                <p className="flex items-center gap-2">
                  <Stethoscope className="h-3.5 w-3.5" /> {client.fundingType} ·{" "}
                  {client.localAuthority}
                </p>
                <p className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" /> {calculateAge(client.dateOfBirth)} yrs ·
                  admitted {formatDate(client.admissionDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-xl bg-brand-light p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-brand">
              <ShieldAlert className="h-4 w-4 text-brand-700" /> Care plan &amp; risk status
            </div>
            <div className="mt-3 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-heading">Care plan review</span>
                  <span className="text-slate-brand">
                    {daysText(daysLeft(client.carePlanNextReview))}
                  </span>
                </div>
                <div className="mt-1">
                  <ExpiryBadge status={statusFor(client.carePlanNextReview)} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-heading">Risk assessment</span>
                  <span className="text-slate-brand">
                    {daysText(daysLeft(client.riskAssessmentNextReview))}
                  </span>
                </div>
                <div className="mt-1">
                  <ExpiryBadge status={statusFor(client.riskAssessmentNextReview)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Clinical profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
                    Conditions
                  </p>
                  <ul className="mt-1 list-inside list-disc space-y-0.5 text-ink">
                    {client.conditions.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
                    Medications
                  </p>
                  <ul className="mt-1 list-inside list-disc space-y-0.5 text-ink">
                    {client.medications.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
                  Allergies
                </p>
                <p className="mt-1 text-ink">{client.allergies}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
                  Mobility needs
                </p>
                <p className="mt-1 text-ink">{client.mobilityNeeds}</p>
              </div>
              {client.notes && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-brand">
                    Clinical notes
                  </p>
                  <p className="mt-1 text-ink">{client.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Complexity flags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {client.careFlags.map((f) => (
                  <Badge key={f} tone="rose" className="px-3 py-1.5 text-sm">
                    {f}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Care team ({team.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {team.map((s) => (
              <Link
                key={s.id}
                href={`/staff/${s.id}`}
                className="flex items-center gap-3 rounded-xl border border-brand/10 px-3 py-2.5 transition-colors hover:bg-brand-light/50"
              >
                <Avatar firstName={s.firstName} lastName={s.lastName} className="h-8 w-8 text-xs" />
                <div>
                  <p className="text-sm font-semibold text-heading">
                    {s.firstName} {s.lastName}
                  </p>
                  <p className="text-xs text-slate-brand">{s.role}</p>
                </div>
              </Link>
            ))}
            {team.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-brand">
                No permanent team assigned.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
