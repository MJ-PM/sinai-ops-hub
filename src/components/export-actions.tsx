"use client";

import { Download, FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { formatDate, getExpiryStatus } from "@/lib/utils";
import {
  exportExcel,
  pdfHeader,
  pdfSection,
  pdfSummaryBlock,
  pdfTable,
} from "@/lib/export-client";
import type {
  CareClient,
  DashboardStats,
  ExpiryItem,
  PolicyDocument,
  StaffComplianceRow,
} from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  valid: "Valid",
  expiring: "Expiring soon",
  overdue: "Overdue",
};

export function ExportActions({
  stats,
  compliance,
  expiry,
  clients,
  policies,
}: {
  stats: DashboardStats;
  compliance: StaffComplianceRow[];
  expiry: ExpiryItem[];
  clients: CareClient[];
  policies: PolicyDocument[];
}) {
  function handlePdf() {
    const doc = new jsPDF();
    pdfHeader(doc, "CQC Audit Readiness Report");

    let y = 40;
    y = pdfSection(doc, "Executive summary", y);
    y = pdfSummaryBlock(doc, [
      { label: "Overall compliance", value: `${stats.overallCompliance}%` },
      { label: "Tracked renewal items", value: String(stats.totalTracked) },
      { label: "Overdue items", value: String(stats.overdueCount), color: [179, 58, 58] },
      { label: "Expiring within 30 days", value: String(stats.expiringCount), color: [176, 122, 30] },
      { label: "Active clients", value: String(stats.activeClients) },
      { label: "Active staff", value: String(stats.activeStaff) },
    ], y);

    y = pdfSection(doc, "Staff file readiness", y);
    y = pdfTable(
      doc,
      ["Staff member", "Role", "DBS", "NMC", "Training valid", "Score"],
      compliance.map((r) => [
        `${r.staff.firstName} ${r.staff.lastName}`,
        r.staff.role,
        `${formatDate(r.staff.dbsExpiry)} (${getExpiryStatus(r.staff.dbsExpiry) === "expired" ? "Overdue" : getExpiryStatus(r.staff.dbsExpiry) === "expiring_soon" ? "Expiring soon" : "Valid"})`,
        r.staff.nmcPin ? `${r.staff.nmcPin} (${r.staff.nmcExpiry ? STATUS_LABEL[getExpiryStatus(r.staff.nmcExpiry)] : ""})` : "n/a",
        `${r.valid}/${r.tracked}`,
        `${r.score}%`,
      ]),
      y
    );

    y = pdfSection(doc, "Client care plan & risk assessment reviews", y);
    y = pdfTable(
      doc,
      ["Client", "Service", "Care plan review", "Risk assessment"],
      clients.map((c) => [
        `${c.firstName} ${c.lastName} (${c.clientReference})`,
        c.serviceType,
        `${formatDate(c.carePlanNextReview)} - ${getExpiryStatus(c.carePlanNextReview) === "expired" ? "Overdue" : getExpiryStatus(c.carePlanNextReview) === "expiring_soon" ? "Expiring soon" : "Valid"}`,
        `${formatDate(c.riskAssessmentNextReview)} - ${getExpiryStatus(c.riskAssessmentNextReview) === "expired" ? "Overdue" : getExpiryStatus(c.riskAssessmentNextReview) === "expiring_soon" ? "Expiring soon" : "Valid"}`,
      ]),
      y
    );

    y = pdfSection(doc, "Policy review dates", y);
    pdfTable(
      doc,
      ["Policy", "Category", "Version", "Next review", "Status"],
      policies.map((p) => [
        p.title,
        p.category,
        p.version,
        formatDate(p.nextReview),
        getExpiryStatus(p.nextReview) === "expired"
          ? "Overdue"
          : getExpiryStatus(p.nextReview) === "expiring_soon"
            ? "Expiring soon"
            : "Valid",
      ]),
      y
    );

    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(
      "Demonstration build - generated from sample data, not live records.",
      14,
      287
    );
    doc.save("sinai-cqc-audit-readiness.pdf");
  }

  function handleExcel() {
    exportExcel(
      [
        {
          name: "Overview",
          rows: [
            {
              Metric: "Overall compliance",
              Value: `${stats.overallCompliance}%`,
            },
            { Metric: "Tracked items", Value: stats.totalTracked },
            { Metric: "Overdue", Value: stats.overdueCount },
            { Metric: "Expiring <= 30 days", Value: stats.expiringCount },
            { Metric: "Valid", Value: stats.validCount },
            { Metric: "Active clients", Value: stats.activeClients },
            { Metric: "Active staff", Value: stats.activeStaff },
          ],
        },
        {
          name: "Staff Compliance",
          rows: compliance.map((r) => ({
            "Staff member": `${r.staff.firstName} ${r.staff.lastName}`,
            "Employee ID": r.staff.employeeId,
            Role: r.staff.role,
            "DBS expiry": formatDate(r.staff.dbsExpiry),
            "DBS status": STATUS_LABEL[getExpiryStatus(r.staff.dbsExpiry)] ?? "Valid",
            "NMC PIN": r.staff.nmcPin ?? "n/a",
            "NMC status": r.staff.nmcExpiry ? (STATUS_LABEL[getExpiryStatus(r.staff.nmcExpiry)] ?? "Valid") : "n/a",
            "Training valid": `${r.valid}/${r.tracked}`,
            Overdue: r.overdue,
            "Compliance score": `${r.score}%`,
          })),
        },
        {
          name: "Expiry Tracker",
          rows: expiry.map((i) => ({
            Category: i.category,
            Item: i.title,
            "Sub area": i.subType,
            Owner: i.ownerName,
            "Expiry date": formatDate(i.expiresAt),
            "Days left": i.daysLeft,
            Status: STATUS_LABEL[i.status] ?? i.status,
          })),
        },
        {
          name: "Client Reviews",
          rows: clients.map((c) => ({
            Client: `${c.firstName} ${c.lastName}`,
            Reference: c.clientReference,
            Service: c.serviceType,
            Risk: c.riskLevel,
            "Care plan review": formatDate(c.carePlanNextReview),
            "Care plan status": getExpiryStatus(c.carePlanNextReview) === "expired" ? "Overdue" : getExpiryStatus(c.carePlanNextReview) === "expiring_soon" ? "Expiring soon" : "Valid",
            "Risk assessment": formatDate(c.riskAssessmentNextReview),
            "Risk status": getExpiryStatus(c.riskAssessmentNextReview) === "expired" ? "Overdue" : getExpiryStatus(c.riskAssessmentNextReview) === "expiring_soon" ? "Expiring soon" : "Valid",
          })),
        },
        {
          name: "Policies",
          rows: policies.map((p) => ({
            Policy: p.title,
            Category: p.category,
            Version: p.version,
            Owner: p.owner,
            "Last review": formatDate(p.lastReview),
            "Next review": formatDate(p.nextReview),
            Status: getExpiryStatus(p.nextReview) === "expired" ? "Overdue" : getExpiryStatus(p.nextReview) === "expiring_soon" ? "Expiring soon" : "Valid",
          })),
        },
      ],
      "sinai-compliance-report.xlsx"
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={handlePdf}>
        <FileDown className="h-4 w-4" /> PDF - Audit Readiness Report
      </Button>
      <Button variant="soft" onClick={handleExcel}>
        <Download className="h-4 w-4" /> Excel - Full compliance pack
      </Button>
    </div>
  );
}