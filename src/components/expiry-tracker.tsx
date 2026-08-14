"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExpiryBadge, daysText } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import { applyRenewals, markRenewed, useDemoOverrides } from "@/lib/demo-store";
import { exportExcel } from "@/lib/export-client";
import type { ExpiryCategory, ExpiryItem } from "@/lib/types";

const CATEGORY_TONE: Record<ExpiryCategory, "brand" | "rose" | "slate" | "neutral"> = {
  "Staff documents": "brand",
  "Training & competency": "rose",
  "Client reviews": "slate",
  Policies: "neutral",
};

type Window = "all" | "overdue" | "next30" | "next90";

export function ExpiryTracker({ items }: { items: ExpiryItem[] }) {
  const overrides = useDemoOverrides();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [period, setPeriod] = useState<Window>("all");
  const [renewedId, setRenewedId] = useState<string | null>(null);

  const rows = useMemo(() => applyRenewals(items, overrides), [items, overrides]);

  const filtered = useMemo(() => {
    return rows.filter((i) => {
      const matchQ = `${i.title} ${i.ownerName}`.toLowerCase().includes(q.toLowerCase());
      const matchCat = cat === "all" || i.category === cat;
      const matchW =
        period === "all" ||
        (period === "overdue" && i.status === "overdue") ||
        (period === "next30" && i.daysLeft >= 0 && i.daysLeft <= 30) ||
        (period === "next90" && i.daysLeft > 30 && i.daysLeft <= 90);
      return matchQ && matchCat && matchW;
    });
  }, [rows, q, cat, period]);

  const ownerHref = (item: ExpiryItem) =>
    item.ownerType === "staff" && item.ownerId
      ? `/staff/${item.ownerId}`
      : item.ownerType === "client" && item.ownerId
        ? `/clients/${item.ownerId}`
        : null;

  function handleRenew(item: ExpiryItem) {
    markRenewed(item);
    setRenewedId(item.id);
    window.setTimeout(() => setRenewedId(null), 2500);
  }

  function handleExport() {
    exportExcel(
      [
        {
          name: "Expiry Tracker",
          rows: rows.map((i) => ({
            Category: i.category,
            Item: i.title,
            "Sub area": i.subType,
            Owner: i.ownerName,
            "Expiry date": formatDate(i.expiresAt),
            "Days left": i.daysLeft,
            Status:
              i.status === "overdue"
                ? "Overdue"
                : i.status === "expiring"
                  ? "Expiring soon"
                  : "Valid",
          })),
        },
      ],
      "sinai-expiry-tracker.xlsx"
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-brand/60" />
          <Input
            className="pl-9"
            placeholder="Search item or owner…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-52">
          <option value="all">All categories</option>
          <option value="Staff documents">Staff documents</option>
          <option value="Training & competency">Training &amp; competency</option>
          <option value="Client reviews">Client reviews</option>
          <option value="Policies">Policies</option>
        </Select>
        <Select value={period} onChange={(e) => setPeriod(e.target.value as Window)} className="w-44">
          <option value="all">Any window</option>
          <option value="overdue">Overdue</option>
          <option value="next30">Next 30 days</option>
          <option value="next90">Next 31–90 days</option>
        </Select>
        <Button variant="soft" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export Excel
        </Button>
      </div>

      <div className="rounded-lg border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-700">
        <span className="font-semibold">Try it:</span> click{" "}
        <span className="font-semibold">Mark renewed</span> on any overdue or expiring
        item - it renews instantly and the status updates. Changes are saved in this
        browser for the whole demo.
      </div>

      <div className="rounded-2xl border border-brand/15 bg-surface shadow-sm">
        <div className="px-5 pt-5 pb-2">
          <p className="text-sm text-slate-brand">
            {filtered.length} of {rows.length} items
            <span className="ml-2 font-semibold text-bad">
              {rows.filter((i) => i.status === "overdue").length} overdue
            </span>
          </p>
        </div>
        <div className="px-5 pb-5">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Item</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Expiry date</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const href = ownerHref(item);
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-semibold text-heading">{item.title}</p>
                      <p className="text-xs text-slate-brand">{item.subType}</p>
                    </TableCell>
                    <TableCell>
                      <Badge tone={CATEGORY_TONE[item.category]}>{item.category}</Badge>
                    </TableCell>
                    <TableCell>
                      {href ? (
                        <Link href={href} className="text-brand-700 hover:underline">
                          {item.ownerName}
                        </Link>
                      ) : (
                        item.ownerName
                      )}
                      {item.ref && (
                        <span className="block text-xs text-slate-brand">{item.ref}</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-brand">
                      {formatDate(item.expiresAt)}
                    </TableCell>
                    <TableCell
                      className={`whitespace-nowrap ${
                        item.daysLeft < 0 ? "font-semibold text-bad" : "text-slate-brand"
                      }`}
                    >
                      {daysText(item.daysLeft)}
                    </TableCell>
                    <TableCell>
                      <ExpiryBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {renewedId === item.id ? (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-ok">
                          <CheckCircle2 className="h-4 w-4" /> Renewed
                        </span>
                      ) : item.status === "valid" ? (
                        <span className="text-xs text-slate-brand/60">-</span>
                      ) : (
                        <Button size="sm" variant="soft" onClick={() => handleRenew(item)}>
                          Mark renewed
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-slate-brand">
                    No items match the current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}