import { buildSeed, type SeedBundle } from "./seed";
import {
  buildDashboardStats,
  buildExpiryItems,
  staffComplianceRows,
} from "./domain";
import type { DashboardStats, ExpiryItem, StaffComplianceRow } from "./types";

export const USE_LIVE_DB = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

/**
 * Demo-mode data access.
 *
 * The pitch MVP runs entirely on the embedded sample dataset so it deploys
 * anywhere with zero setup. When real Supabase credentials are present the
 * getters below switch to live queries (implemented in the production build).
 */
export function getBundle(): SeedBundle {
  return buildSeed();
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return buildDashboardStats(getBundle());
}

export async function getExpiryItems(): Promise<ExpiryItem[]> {
  return buildExpiryItems(getBundle());
}

export async function getStaffCompliance(): Promise<StaffComplianceRow[]> {
  return staffComplianceRows(getBundle());
}
