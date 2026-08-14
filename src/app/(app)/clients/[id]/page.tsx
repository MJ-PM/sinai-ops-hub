import { getBundle } from "@/lib/data";
import { clientById } from "@/lib/domain";
import { ClientDetail } from "@/components/client-detail";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bundle = getBundle();
  const seedClient = clientById(bundle, id) ?? null;

  return (
    <ClientDetail id={id} seedClient={seedClient} seedStaff={bundle.staff} />
  );
}
