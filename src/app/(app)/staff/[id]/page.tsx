import { getBundle } from "@/lib/data";
import { staffById } from "@/lib/domain";
import { StaffDetail } from "@/components/staff-detail";

export const dynamic = "force-dynamic";

export default async function StaffDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bundle = getBundle();
  const seedStaff = staffById(bundle, id) ?? null;

  return (
    <StaffDetail id={id} seedStaff={seedStaff} seedClients={bundle.clients} />
  );
}
