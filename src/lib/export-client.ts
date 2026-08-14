"use client";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface AutotableDoc extends jsPDF {
  lastAutoTable: { finalY: number };
}

function tableFinalY(doc: jsPDF): number {
  return (doc as AutotableDoc).lastAutoTable.finalY;
}

export interface SheetData {
  name: string;
  rows: Record<string, string | number | boolean | null | undefined>[];
}

export function exportExcel(sheets: SheetData[], filename: string) {
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const ws = XLSX.utils.json_to_sheet(sheet.rows);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}

const BRAND: [number, number, number] = [106, 147, 195];

export function pdfHeader(doc: jsPDF, subtitle: string) {
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Sinai Healthcare Ltd", 14, 13);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Ops & Compliance Hub - " + subtitle, 14, 20);
  doc.text(
    "Kent, United Kingdom · CQC-regulated domiciliary & complex nursing care",
    14,
    25
  );

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.text(
    `Report generated ${new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}`,
    196,
    36,
    { align: "right" }
  );
}

export function pdfSection(
  doc: jsPDF,
  title: string,
  y: number
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...BRAND);
  doc.text(title, 14, y);
  doc.setDrawColor(...BRAND);
  doc.setLineWidth(0.4);
  doc.line(14, y + 2.5, 196, y + 2.5);
  doc.setTextColor(44, 44, 44);
  return y + 9;
}

export function pdfSummaryBlock(
  doc: jsPDF,
  items: { label: string; value: string; color?: [number, number, number] }[],
  y: number
): number {
  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: items.map((i) => [i.label, i.value]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: BRAND,
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [238, 242, 247] },
    margin: { left: 14, right: 14 },
  });
  return tableFinalY(doc) + 10;
}

export function pdfTable(
  doc: jsPDF,
  head: string[],
  body: (string | number)[][],
  startY: number
): number {
  autoTable(doc, {
    head: [head],
    body,
    startY,
    theme: "grid",
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: BRAND, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [238, 242, 247] },
    margin: { left: 14, right: 14 },
  });
  return tableFinalY(doc) + 10;
}