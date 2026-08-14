import { Badge } from "@/components/ui/badge";
import type { ExpiryStatus, RiskLevel, ServiceType } from "@/lib/types";

export function ExpiryBadge({ status }: { status: ExpiryStatus }) {
  if (status === "overdue") return <Badge tone="bad">Overdue</Badge>;
  if (status === "expiring") return <Badge tone="warn">Expiring soon</Badge>;
  return <Badge tone="ok">Valid</Badge>;
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  if (level === "high") return <Badge tone="bad">High</Badge>;
  if (level === "medium") return <Badge tone="warn">Medium</Badge>;
  return <Badge tone="ok">Low</Badge>;
}

const serviceTones: Record<ServiceType, "brand" | "slate" | "neutral" | "ok" | "rose"> = {
  "Domiciliary": "brand",
  "Day & Night": "slate",
  "Respite": "neutral",
  "Supported Living": "ok",
  "Complex Care": "rose",
};

export function ServiceBadge({ service }: { service: ServiceType }) {
  return <Badge tone={serviceTones[service]}>{service}</Badge>;
}

export function daysText(daysLeft: number): string {
  if (daysLeft < 0) {
    const d = Math.abs(daysLeft);
    return `${d} day${d === 1 ? "" : "s"} ago`;
  }
  if (daysLeft === 0) return "Today";
  return `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;
}