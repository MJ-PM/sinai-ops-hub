import type {
  CareClient,
  DashboardStats,
  ExpiryCategory,
  ExpiryItem,
  ExpiryStatus,
  StaffComplianceRow,
  StaffMember,
} from "./types";
import { buildSeed, type SeedBundle } from "./seed";

const DAY = 24 * 60 * 60 * 1000;

export function statusFor(expiresAt: string, now = Date.now()): ExpiryStatus {
  const diffDays = Math.ceil((new Date(expiresAt).getTime() - now) / DAY);
  if (diffDays < 0) return "overdue";
  if (diffDays <= 30) return "expiring";
  return "valid";
}

export function daysLeft(expiresAt: string, now = Date.now()): number {
  return Math.ceil((new Date(expiresAt).getTime() - now) / DAY);
}

interface ItemInput {
  id: string;
  category: ExpiryCategory;
  subType: string;
  title: string;
  ownerId: string | null;
  ownerName: string;
  ownerType: "staff" | "client" | "organisation";
  expiresAt: string;
  ref: string | null;
}

function makeItems(bundle: SeedBundle): ItemInput[] {
  const items: ItemInput[] = [];

  for (const s of bundle.staff) {
    items.push({
      id: `${s.id}-dbs`,
      category: "Staff documents",
      subType: "DBS Check",
      title: "DBS Check",
      ownerId: s.id,
      ownerName: `${s.firstName} ${s.lastName}`,
      ownerType: "staff",
      expiresAt: s.dbsExpiry,
      ref: s.employeeId,
    });
    if (s.rightToWorkExpiry) {
      items.push({
        id: `${s.id}-rtw`,
        category: "Staff documents",
        subType: "Right to Work",
        title: "Right to Work",
        ownerId: s.id,
        ownerName: `${s.firstName} ${s.lastName}`,
        ownerType: "staff",
        expiresAt: s.rightToWorkExpiry,
        ref: s.employeeId,
      });
    }
    if (s.nmcPin && s.nmcExpiry) {
      items.push({
        id: `${s.id}-nmc`,
        category: "Staff documents",
        subType: "NMC Registration",
        title: "NMC Registration",
        ownerId: s.id,
        ownerName: `${s.firstName} ${s.lastName}`,
        ownerType: "staff",
        expiresAt: s.nmcExpiry,
        ref: s.nmcPin,
      });
    }
    for (const t of s.training) {
      items.push({
        id: `${s.id}-tr-${t.name}`,
        category: "Training & competency",
        subType: t.category === "clinical" ? "Clinical competency" : "Core training",
        title: t.name,
        ownerId: s.id,
        ownerName: `${s.firstName} ${s.lastName}`,
        ownerType: "staff",
        expiresAt: t.expiresAt,
        ref: s.employeeId,
      });
    }
  }

  for (const c of bundle.clients) {
    items.push({
      id: `${c.id}-cp`,
      category: "Client reviews",
      subType: "Care plan review",
      title: "Care plan review",
      ownerId: c.id,
      ownerName: `${c.firstName} ${c.lastName}`,
      ownerType: "client",
      expiresAt: c.carePlanNextReview,
      ref: c.clientReference,
    });
    items.push({
      id: `${c.id}-ra`,
      category: "Client reviews",
      subType: "Risk assessment",
      title: "Risk assessment review",
      ownerId: c.id,
      ownerName: `${c.firstName} ${c.lastName}`,
      ownerType: "client",
      expiresAt: c.riskAssessmentNextReview,
      ref: c.clientReference,
    });
  }

  for (const p of bundle.policies) {
    items.push({
      id: `${p.id}-review`,
      category: "Policies",
      subType: "Policy review",
      title: p.title,
      ownerId: null,
      ownerName: p.title,
      ownerType: "organisation",
      expiresAt: p.nextReview,
      ref: p.version,
    });
  }

  return items;
}

export function buildExpiryItems(bundle = buildSeed()): ExpiryItem[] {
  const now = Date.now();
  return makeItems(bundle)
    .map((i) => ({
      ...i,
      daysLeft: daysLeft(i.expiresAt, now),
      status: statusFor(i.expiresAt, now),
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function staffComplianceRows(bundle = buildSeed()): StaffComplianceRow[] {
  const rows: StaffComplianceRow[] = bundle.staff.map((staff) => {
    const dates: { expiresAt: string }[] = [{ expiresAt: staff.dbsExpiry }];
    if (staff.rightToWorkExpiry) dates.push({ expiresAt: staff.rightToWorkExpiry });
    if (staff.nmcExpiry) dates.push({ expiresAt: staff.nmcExpiry });
    for (const t of staff.training) dates.push({ expiresAt: t.expiresAt });

    const tracked = dates.length;
    const overdue = dates.filter((d) => statusFor(d.expiresAt) === "overdue").length;
    const expiring = dates.filter((d) => statusFor(d.expiresAt) === "expiring").length;
    const valid = tracked - overdue - expiring;

    return {
      staff,
      tracked,
      valid,
      expiring,
      overdue,
      score: tracked === 0 ? 100 : Math.round(((tracked - overdue) / tracked) * 100),
    };
  });

  return rows.sort((a, b) => a.score - b.score);
}

export function buildDashboardStats(bundle = buildSeed()): DashboardStats {
  const expiry = buildExpiryItems(bundle);
  const byCategory = expiry.reduce<
    Record<ExpiryCategory, { overdue: number; expiring: number; valid: number }>
  >(
    (acc, item) => {
      acc[item.category][item.status]++;
      return acc;
    },
    {
      "Staff documents": { overdue: 0, expiring: 0, valid: 0 },
      "Training & competency": { overdue: 0, expiring: 0, valid: 0 },
      "Client reviews": { overdue: 0, expiring: 0, valid: 0 },
      Policies: { overdue: 0, expiring: 0, valid: 0 },
    }
  );

  const overdueCount = expiry.filter((i) => i.status === "overdue").length;
  const expiringCount = expiry.filter((i) => i.status === "expiring").length;
  const validCount = expiry.filter((i) => i.status === "valid").length;
  const totalTracked = expiry.length;

  return {
    activeClients: bundle.clients.filter((c) => c.status === "active").length,
    activeStaff: bundle.staff.length,
    totalTracked,
    overdueCount,
    expiringCount,
    validCount,
    overallCompliance:
      totalTracked === 0
        ? 100
        : Math.round(((totalTracked - overdueCount) / totalTracked) * 100),
    expiringByCategory: (Object.keys(byCategory) as ExpiryCategory[]).map((k) => ({
      category: k,
      ...byCategory[k],
    })),
  };
}

export function staffById(bundle: SeedBundle, id: string): StaffMember | undefined {
  return bundle.staff.find((s) => s.id === id);
}

export function clientById(bundle: SeedBundle, id: string): CareClient | undefined {
  return bundle.clients.find((c) => c.id === id);
}
