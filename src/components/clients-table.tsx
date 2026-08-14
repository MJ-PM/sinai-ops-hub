"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Avatar } from "@/components/brand";
import { ExpiryBadge, RiskBadge, ServiceBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusFor } from "@/lib/domain";
import { addClientRecord, newId, useDemoOverrides } from "@/lib/demo-store";
import { calculateAge, formatDate } from "@/lib/utils";
import type { CareClient, RiskLevel, ServiceType } from "@/lib/types";

const SERVICES: ServiceType[] = [
  "Complex Care",
  "Domiciliary",
  "Day & Night",
  "Respite",
  "Supported Living",
];

const toIso = (date: string) => (date ? new Date(date).toISOString() : "");

export function ClientsTable({ clients }: { clients: CareClient[] }) {
  const overrides = useDemoOverrides();
  const [q, setQ] = useState("");
  const [service, setService] = useState("all");
  const [open, setOpen] = useState(false);

  const allClients = useMemo(
    () => [...overrides.addedClients, ...clients],
    [overrides, clients]
  );

  const addedIds = useMemo(
    () => new Set(overrides.addedClients.map((c) => c.id)),
    [overrides]
  );

  const filtered = useMemo(() => {
    return allClients.filter((c) => {
      const name = `${c.firstName} ${c.lastName}`.toLowerCase();
      const matchQ =
        name.includes(q.toLowerCase()) ||
        c.clientReference.toLowerCase().includes(q.toLowerCase());
      const matchS = service === "all" || c.serviceType === service;
      return matchQ && matchS;
    });
  }, [allClients, q, service]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    serviceType: "Domiciliary" as ServiceType,
    riskLevel: "low" as RiskLevel,
    dob: "",
    carePlan: "",
    riskAssessment: "",
    flags: "",
  });

  function handleAdd() {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.carePlan) return;
    const client: CareClient = {
      id: newId("cli"),
      clientReference: `CLI-NEW-${String(allClients.length + 1).padStart(4, "0")}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      dateOfBirth: toIso(form.dob) || new Date(Date.now() - 70 * 365 * 24 * 3600 * 1000).toISOString(),
      gender: "Female",
      address: "Kent, United Kingdom",
      phone: "01700 000 000",
      gpPractice: "Local GP practice",
      serviceType: form.serviceType,
      fundingType: "Local Authority",
      localAuthority: "Kent County Council",
      conditions: [],
      medications: [],
      allergies: "None known",
      mobilityNeeds: "To be assessed",
      careFlags: form.flags ? form.flags.split(",").map((f) => f.trim()).filter(Boolean) : [],
      riskLevel: form.riskLevel,
      status: "active",
      admissionDate: new Date().toISOString(),
      carePlanNextReview: toIso(form.carePlan),
      riskAssessmentNextReview: toIso(form.riskAssessment) || toIso(form.carePlan),
      assignedStaffIds: [],
      notes: "Added during demonstration.",
    };
    addClientRecord(client);
    setOpen(false);
    setForm({
      firstName: "",
      lastName: "",
      serviceType: "Domiciliary",
      riskLevel: "low",
      dob: "",
      carePlan: "",
      riskAssessment: "",
      flags: "",
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-brand/60" />
          <Input
            className="pl-9"
            placeholder="Search client or reference…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="sm:w-56"
        >
          <option value="all">All services</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add client
        </Button>
      </div>

      <div className="rounded-2xl border border-brand/15 bg-surface shadow-sm">
        <div className="px-5 pt-5 pb-2">
          <p className="text-sm text-slate-brand">
            {filtered.length} of {allClients.length} clients shown
          </p>
        </div>
        <div className="px-5 pb-5">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Client</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Complexity</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Care plan review</TableHead>
                <TableHead>Risk assessment</TableHead>
                <TableHead>Team</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => {
                const isAdded = addedIds.has(c.id);
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link href={`/clients/${c.id}`} className="flex items-center gap-3">
                        <Avatar firstName={c.firstName} lastName={c.lastName} />
                        <span>
                          <span className="block font-semibold text-heading">
                            {c.firstName} {c.lastName}
                          </span>
                          <span className="block text-xs text-slate-brand">
                            {c.clientReference} · {calculateAge(c.dateOfBirth)} yrs
                            {isAdded ? " · just added" : ""}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <ServiceBadge service={c.serviceType} />
                    </TableCell>
                    <TableCell>
                      {c.careFlags.length > 0 ? (
                        <div className="flex max-w-56 flex-wrap gap-1">
                          {c.careFlags.slice(0, 2).map((f) => (
                            <Badge key={f} tone="rose">
                              {f}
                            </Badge>
                          ))}
                          {c.careFlags.length > 2 && (
                            <Badge tone="neutral">+{c.careFlags.length - 2}</Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-brand/70">Standard</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <RiskBadge level={c.riskLevel} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="mr-2 text-slate-brand">{formatDate(c.carePlanNextReview)}</span>
                      <ExpiryBadge status={statusFor(c.carePlanNextReview)} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="mr-2 text-slate-brand">
                        {formatDate(c.riskAssessmentNextReview)}
                      </span>
                      <ExpiryBadge status={statusFor(c.riskAssessmentNextReview)} />
                    </TableCell>
                    <TableCell className="text-slate-brand">
                      {c.assignedStaffIds.length} staff
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add client"
        subtitle="Record is saved to this browser for the demo."
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">First name</label>
              <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Last name</label>
              <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Date of birth</label>
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Risk level</label>
              <Select value={form.riskLevel} onChange={(e) => setForm({ ...form, riskLevel: e.target.value as RiskLevel })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-heading">Service type</label>
            <Select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value as ServiceType })}>
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Care plan next review</label>
              <Input type="date" value={form.carePlan} onChange={(e) => setForm({ ...form, carePlan: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Risk assessment review</label>
              <Input type="date" value={form.riskAssessment} onChange={(e) => setForm({ ...form, riskAssessment: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-heading">
              Complexity flags (comma-separated, optional)
            </label>
            <Input
              placeholder="e.g. Tracheostomy, Catheter care"
              value={form.flags}
              onChange={(e) => setForm({ ...form, flags: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.firstName || !form.lastName || !form.carePlan}>
              Add client
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}