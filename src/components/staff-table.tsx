"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Avatar } from "@/components/brand";
import { ExpiryBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusFor } from "@/lib/domain";
import {
  addStaffRecord,
  complianceRowFor,
  newId,
  useDemoOverrides,
} from "@/lib/demo-store";
import { formatDate } from "@/lib/utils";
import type { StaffComplianceRow, StaffMember, StaffRole } from "@/lib/types";

const ROLES: StaffRole[] = [
  "Registered Manager",
  "Clinical Lead",
  "Registered Nurse",
  "Senior Care Assistant",
  "Care Assistant",
  "Coordinator",
];

function overall(score: number) {
  if (score >= 90) return { label: "Compliant", tone: "ok" as const };
  if (score >= 75) return { label: "Attention", tone: "warn" as const };
  return { label: "Action needed", tone: "bad" as const };
}

const toIso = (date: string) => (date ? new Date(date).toISOString() : "");

export function StaffTable({ rows }: { rows: StaffComplianceRow[] }) {
  const overrides = useDemoOverrides();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [open, setOpen] = useState(false);

  const allRows = useMemo(
    () => [...overrides.addedStaff.map(complianceRowFor), ...rows],
    [overrides, rows]
  );

  const addedIds = useMemo(
    () => new Set(overrides.addedStaff.map((s) => s.id)),
    [overrides]
  );

  const filtered = useMemo(() => {
    return allRows.filter((r) => {
      const name = `${r.staff.firstName} ${r.staff.lastName}`.toLowerCase();
      const matchQ = name.includes(q.toLowerCase()) || r.staff.employeeId.toLowerCase().includes(q.toLowerCase());
      const matchRole = role === "all" || r.staff.role === role;
      return matchQ && matchRole;
    });
  }, [allRows, q, role]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    role: "Care Assistant" as StaffRole,
    email: "",
    phone: "",
    dbs: "",
    rightToWork: "",
    nmcPin: "",
    nmcExpiry: "",
  });

  function handleAdd() {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.dbs) return;
    const staff: StaffMember = {
      id: newId("st"),
      employeeId: `SIN-NEW-${String(allRows.length + 1).padStart(3, "0")}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      role: form.role,
      email: form.email.trim() || `${form.firstName.toLowerCase()}.${form.lastName.toLowerCase()}@sinaihealthcare.co.uk`,
      phone: form.phone.trim() || "07700 000 000",
      address: "Kent, United Kingdom",
      startDate: new Date().toISOString(),
      employmentType: "full_time",
      dbsExpiry: toIso(form.dbs),
      rightToWorkExpiry: form.rightToWork ? toIso(form.rightToWork) : null,
      nmcPin: form.nmcPin.trim() || null,
      nmcExpiry: form.nmcExpiry ? toIso(form.nmcExpiry) : null,
      assignedClientIds: [],
      training: [],
    };
    addStaffRecord(staff);
    setOpen(false);
    setForm({
      firstName: "",
      lastName: "",
      role: "Care Assistant",
      email: "",
      phone: "",
      dbs: "",
      rightToWork: "",
      nmcPin: "",
      nmcExpiry: "",
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-brand/60" />
          <Input
            className="pl-9"
            placeholder="Search by name or employee ID…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select value={role} onChange={(e) => setRole(e.target.value)} className="sm:w-56">
          <option value="all">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
        <Button onClick={() => setOpen(true)} className="sm:w-auto">
          <Plus className="h-4 w-4" /> Add staff
        </Button>
      </div>

      <div className="rounded-2xl border border-brand/15 bg-surface shadow-sm">
        <div className="px-5 pt-5 pb-2">
          <p className="text-sm text-slate-brand">
            {filtered.length} of {allRows.length} staff shown
          </p>
        </div>
        <div className="px-5 pb-5">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Staff member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>DBS</TableHead>
                <TableHead>NMC</TableHead>
                <TableHead>Training</TableHead>
                <TableHead>Compliance</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => {
                const dbs = statusFor(r.staff.dbsExpiry);
                const nmcStatus = r.staff.nmcExpiry ? statusFor(r.staff.nmcExpiry) : null;
                const o = overall(r.score);
                const isAdded = addedIds.has(r.staff.id);
                return (
                  <TableRow key={r.staff.id}>
                    <TableCell>
                      <Link
                        href={`/staff/${r.staff.id}`}
                        className="flex items-center gap-3"
                      >
                        <Avatar firstName={r.staff.firstName} lastName={r.staff.lastName} />
                        <span>
                          <span className="block font-semibold text-heading">
                            {r.staff.firstName} {r.staff.lastName}
                          </span>
                          <span className="block text-xs text-slate-brand">
                            {r.staff.employeeId}
                            {isAdded ? " · just added" : ""}
                          </span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge tone={r.staff.role.includes("Nurse") || r.staff.role === "Registered Manager" || r.staff.role === "Clinical Lead" ? "brand" : "slate"}>
                        {r.staff.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="whitespace-nowrap text-slate-brand">
                        {formatDate(r.staff.dbsExpiry)}
                      </span>
                      <span className="ml-2">
                        <ExpiryBadge status={dbs} />
                      </span>
                    </TableCell>
                    <TableCell>
                      {r.staff.nmcPin ? (
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-ink">{r.staff.nmcPin}</span>
                          {nmcStatus && <ExpiryBadge status={nmcStatus} />}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-brand/70">n/a</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-brand">
                      {r.valid}/{r.tracked} valid
                      {r.overdue > 0 && (
                        <span className="ml-1 font-semibold text-bad">
                          · {r.overdue} overdue
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="min-w-32">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={r.score}
                          tone={r.score >= 90 ? "brand" : r.score >= 75 ? "warn" : "bad"}
                          className="w-20"
                        />
                        <span className="text-xs font-semibold text-heading">{r.score}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge tone={o.tone}>{o.label}</Badge>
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
        title="Add staff member"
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
          <div>
            <label className="mb-1 block text-xs font-semibold text-heading">Role</label>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Email</label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Phone</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">DBS expiry</label>
              <Input type="date" value={form.dbs} onChange={(e) => setForm({ ...form, dbs: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">Right to work (optional)</label>
              <Input type="date" value={form.rightToWork} onChange={(e) => setForm({ ...form, rightToWork: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">NMC PIN (nurses only)</label>
              <Input placeholder="e.g. 12A3456B" value={form.nmcPin} onChange={(e) => setForm({ ...form, nmcPin: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-heading">NMC expiry</label>
              <Input type="date" value={form.nmcExpiry} onChange={(e) => setForm({ ...form, nmcExpiry: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!form.firstName || !form.lastName || !form.dbs}>
              Add staff member
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}