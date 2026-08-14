"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { DashboardStats } from "@/lib/types";

const STATUS_COLORS = {
  valid: "#2f7d4f",
  expiring: "#b07a1e",
  overdue: "#b33a3a",
};

const CATEGORY_ORDER: Record<string, number> = {
  "Staff documents": 0,
  "Training & competency": 1,
  "Client reviews": 2,
  Policies: 3,
};

function DonutLabel({ compliance }: { compliance: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <span className="font-heading text-3xl font-semibold text-heading">
        {compliance}%
      </span>
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-brand">
        compliant
      </span>
    </div>
  );
}

export function ComplianceCharts({ stats }: { stats: DashboardStats }) {
  const donutData = [
    { name: "Valid", value: stats.validCount, color: STATUS_COLORS.valid },
    { name: "Expiring ≤ 30d", value: stats.expiringCount, color: STATUS_COLORS.expiring },
    { name: "Overdue", value: stats.overdueCount, color: STATUS_COLORS.overdue },
  ].filter((d) => d.value > 0);

  const barData = [...stats.expiringByCategory]
    .sort((a, b) => CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category])
    .map((c) => ({
      name: c.category,
      Overdue: c.overdue,
      "Expiring ≤ 30d": c.expiring,
    }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-brand/15 bg-surface p-5 shadow-sm">
        <h3 className="font-heading text-base font-semibold text-heading">
          Overall compliance status
        </h3>
        <p className="mb-2 text-xs text-slate-brand">
          Distribution of all {stats.totalTracked} tracked renewal items
        </p>
        <div className="relative h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                innerRadius={78}
                outerRadius={108}
                paddingAngle={2}
                stroke="none"
              >
                {donutData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" iconType="circle" iconSize={9} />
            </PieChart>
          </ResponsiveContainer>
          <DonutLabel compliance={stats.overallCompliance} />
        </div>
      </div>

      <div className="rounded-2xl border border-brand/15 bg-surface p-5 shadow-sm">
        <h3 className="font-heading text-base font-semibold text-heading">
          Attention by area
        </h3>
        <p className="mb-2 text-xs text-slate-brand">
          Overdue and upcoming renewals per compliance area
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,130,150,0.22)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--slate-brand)" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--slate-brand)" }} />
              <Tooltip cursor={{ fill: "rgba(106,147,195,0.08)" }} />
              <Legend iconType="circle" iconSize={9} />
              <Bar dataKey="Overdue" fill="#b33a3a" radius={[4, 4, 0, 0]} maxBarSize={36} />
              <Bar dataKey="Expiring ≤ 30d" fill="#b07a1e" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}