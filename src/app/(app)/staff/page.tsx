import { getStaffCompliance } from "@/lib/data";
import { StaffTable } from "@/components/staff-table";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const rows = await getStaffCompliance();
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-slate-brand">
        Everything a clinical administrator and the care team need on every
        colleague - DBS, right to work, NMC registration and the full training
        &amp; competency matrix, tracked to expiry.
      </p>
      <StaffTable rows={rows} />
    </div>
  );
}