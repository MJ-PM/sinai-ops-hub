"use client";

import { useSyncExternalStore } from "react";
import { buildExpiryItems, daysLeft, statusFor } from "./domain";
import { buildSeed, type SeedBundle } from "./seed";
import type {
  CareClient,
  ExpiryItem,
  StaffComplianceRow,
  StaffMember,
} from "./types";

const STORAGE_KEY = "sinai_demo_v1";
const STORE_EVENT = "sinai-demo-store";

export interface DemoOverrides {
  addedStaff: StaffMember[];
  addedClients: CareClient[];
  renewed: Record<string, string>; // expiry item id -> new expiry ISO
}

const EMPTY: DemoOverrides = { addedStaff: [], addedClients: [], renewed: {} };

export function loadOverrides(): DemoOverrides {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<DemoOverrides>;
    return {
      addedStaff: parsed.addedStaff ?? [],
      addedClients: parsed.addedClients ?? [],
      renewed: parsed.renewed ?? {},
    };
  } catch {
    return EMPTY;
  }
}

function save(overrides: DemoOverrides) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new Event(STORE_EVENT));
}

// --- Reactive, hydration-safe store ---------------------------------------
let cachedSnapshot: DemoOverrides = EMPTY;

function getSnapshot(): DemoOverrides {
  return cachedSnapshot;
}

function getServerSnapshot(): DemoOverrides {
  return EMPTY;
}

function subscribe(onChange: () => void): () => void {
  cachedSnapshot = loadOverrides();
  const handler = () => {
    cachedSnapshot = loadOverrides();
    onChange();
  };
  window.addEventListener(STORE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useDemoOverrides(): DemoOverrides {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function resetDemoData() {
  save(EMPTY);
}

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addStaffRecord(staff: StaffMember) {
  const o = loadOverrides();
  o.addedStaff.push(staff);
  save(o);
}

export function addClientRecord(client: CareClient) {
  const o = loadOverrides();
  o.addedClients.push(client);
  save(o);
}

const MONTHS = 30 * 24 * 60 * 60 * 1000;

export function newExpiryFor(item: Pick<ExpiryItem, "subType" | "title">): string {
  let months = 12;
  if (/dbs/i.test(item.title)) months = 36;
  else if (item.subType === "Care plan review") months = 6;
  else if (/risk assessment/i.test(item.title)) months = 12;
  return new Date(Date.now() + months * MONTHS).toISOString();
}

export function markRenewed(item: ExpiryItem): ExpiryItem {
  const newExpiry = newExpiryFor(item);
  const o = loadOverrides();
  o.renewed[item.id] = newExpiry;
  save(o);
  return { ...item, expiresAt: newExpiry, daysLeft: daysLeft(newExpiry), status: "valid" };
}

export function applyRenewals(items: ExpiryItem[], overrides?: DemoOverrides): ExpiryItem[] {
  const renewed = (overrides ?? loadOverrides()).renewed;
  if (Object.keys(renewed).length === 0) return items;
  return items.map((i) => {
    const ne = renewed[i.id];
    if (!ne) return i;
    return { ...i, expiresAt: ne, daysLeft: daysLeft(ne), status: statusFor(ne) };
  });
}

export function mergedClients(base: CareClient[]): CareClient[] {
  return [...loadOverrides().addedClients, ...base];
}

export function complianceRowFor(staff: StaffMember): StaffComplianceRow {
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
}

export function mergedStaffRows(base: StaffComplianceRow[]): StaffComplianceRow[] {
  const added = loadOverrides().addedStaff.map(complianceRowFor);
  return [...added, ...base];
}

export function addedCounts() {
  const o = loadOverrides();
  return { staff: o.addedStaff.length, clients: o.addedClients.length };
}

/**
 * Applies every recorded renewal back onto the source bundle so derived
 * stats, compliance rows and expiry items all stay consistent with the
 * Expiry Tracker. Dates are patched by expiry-item id.
 */
export function applyRenewalsToBundle(
  bundle: SeedBundle,
  overrides?: DemoOverrides
): SeedBundle {
  const renewed = (overrides ?? loadOverrides()).renewed;
  if (Object.keys(renewed).length === 0) return bundle;

  const staff = bundle.staff.map((s) => {
    let copy: StaffMember | null = null;
    const patch = (fn: (x: StaffMember) => void) => {
      if (copy === null) {
        copy = { ...s, training: s.training.map((t) => ({ ...t })) };
      }
      fn(copy);
    };

    const dbs = renewed[`${s.id}-dbs`];
    if (dbs) patch((x) => (x.dbsExpiry = dbs));

    const rtw = renewed[`${s.id}-rtw`];
    if (rtw && s.rightToWorkExpiry) patch((x) => (x.rightToWorkExpiry = rtw));

    const nmc = renewed[`${s.id}-nmc`];
    if (nmc && s.nmcExpiry) patch((x) => (x.nmcExpiry = nmc));

    for (const t of s.training) {
      const tr = renewed[`${s.id}-tr-${t.name}`];
      if (tr)
        patch((x) => {
          const target = x.training.find((y) => y.name === t.name);
          if (target) target.expiresAt = tr;
        });
    }

    return copy ?? s;
  });

  const clients = bundle.clients.map((c) => {
    const cp = renewed[`${c.id}-cp`];
    const ra = renewed[`${c.id}-ra`];
    if (!cp && !ra) return c;
    return {
      ...c,
      carePlanNextReview: cp ?? c.carePlanNextReview,
      riskAssessmentNextReview: ra ?? c.riskAssessmentNextReview,
    };
  });

  const policies = bundle.policies.map((p) => {
    const r = renewed[`${p.id}-review`];
    return r ? { ...p, nextReview: r } : p;
  });

  return { staff, clients, policies };
}

/** Overdue count including any renewals made this session. */
export function renewalsAwareOverdueCount(overrides?: DemoOverrides): number {
  return buildExpiryItems(applyRenewalsToBundle(buildSeed(), overrides)).filter(
    (i) => i.status === "overdue"
  ).length;
}
